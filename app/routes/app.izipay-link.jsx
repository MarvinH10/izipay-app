import {
  Box,
  Card,
  Layout,
  Page,
  Text,
  BlockStack,
  Button,
  Banner,
  Spinner,
  InlineStack,
  TextField,
  Select,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import React, { useState, useEffect } from "react";
import { json } from "@remix-run/node";
import { useLoaderData, useFetcher } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import axios from "axios";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const ordersResp = await admin.graphql(`
    query {
      orders(first: 10, query: "financial_status:pending") {
        edges {
          node {
            id
            name
            totalPriceSet { shopMoney { amount currencyCode } }
            lineItems(first: 3) { edges { node { title } } }
          }
        }
      }
    }
  `);
  const ordersData = await ordersResp.json();
  const orders = (ordersData.data.orders.edges || []).map(({ node }) => ({
    id: node.id,
    name: node.name,
    amount: node.totalPriceSet.shopMoney.amount,
    currency: node.totalPriceSet.shopMoney.currencyCode,
    // customer: { name: node.customer?.displayName || "-" }, // Eliminado por permisos
    description: node.lineItems.edges.map(e => e.node.title).join(", "),
    type: "order",
  }));
  const draftResp = await admin.graphql(`
    query {
      draftOrders(first: 10) {
        edges {
          node {
            id
            name
            totalPriceSet { shopMoney { amount currencyCode } }
            lineItems(first: 3) { edges { node { title } } }
          }
        }
      }
    }
  `);
  const draftData = await draftResp.json();
  const drafts = (draftData.data.draftOrders.edges || []).map(({ node }) => ({
    id: node.id,
    name: node.name,
    amount: node.totalPriceSet.shopMoney.amount,
    currency: node.totalPriceSet.shopMoney.currencyCode,
    // customer: { name: node.customer?.displayName || "-" }, // Eliminado por permisos
    description: node.lineItems.edges.map(e => e.node.title).join(", "),
    type: "draft",
  }));
  return json({ orders: [...orders, ...drafts] });
};

export const action = async ({ request }) => {
  try {
    // 1. Obtener datos del formulario (solo amount, currency, description)
    const formData = await request.formData();
    const amount = formData.get("amount") || "1.00";
    const currency = formData.get("currency") || "PEN";
    const description = formData.get("description") || "Pago de prueba Izipay";

    // 2. Datos de prueba fijos (ajusta según tus credenciales de sandbox)
    const merchantCode = "4007701";
    const publicKey = "VErethUtraQuxas57wuMuquprADrAHAb";
    const transactionId = Date.now().toString();
    const orderNumber = merchantCode;
    const apiUrlToken = "https://sandbox-api-pw.izipay.pe/security/v1/Token/Generate";

    // 3. Obtener token de sesión
    const tokenResp = await axios.post(
      apiUrlToken,
      {
        requestSource: "ECOMMERCE",
        merchantCode,
        orderNumber,
        publicKey,
        amount: "0.00",
      },
      {
        headers: {
          "Content-Type": "application/json",
          transactionId,
        },
        timeout: 10000,
      }
    );
    const token = tokenResp.data?.response?.token;
    if (!token) {
      return json({ success: false, message: "No se pudo obtener el token de sesión", debug: tokenResp.data });
    }

    // 4. Preparar body para crear el link
    const expirationDate = new Date(Date.now() + 24 * 60 * 60 * 1000) // +1 día
      .toISOString().replace("T", " ").replace(/\..+/, ".000");
    const body = {
      merchantCode,
      productDescription: description,
      amount: amount,
      currency,
      expirationDate,
      wayOfUse: "INDIVIDUAL",
      email_Notification: "test@izipay.pe",
      payMethod: "CARD",
      referenceCode: `REF${transactionId}`,
      languageUsed: "ESP",
      urL_Terms_and_Conditions: "https://www.izipay.pe/pdf/terminos-y-condiciones-formulario-pago",
      billing: {
        firstName: "Juan",
        lastName: "Perez",
        email: "micorreo@example.com",
        phoneNumber: "987654321",
        street: "Av. Jorge Chávez 275",
        postalCode: "15074",
        city: "Lima",
        state: "Lima",
        country: "PE",
        documentType: "DNI",
        document: "26589745"
      },
      shipping: {
        firstName: "Juan",
        lastName: "Silva",
        email: "usuario@sucorreo.com",
        phoneNumber: "987654231",
        street: "Av. Jorge Chávez 275",
        postalCode: "15074",
        city: "Lima",
        state: "Lima",
        country: "PE",
        documentType: "DNI",
        document: "00011100"
      },
      customFields: [
        { name: "field1", value: "myCustomValue" }
      ]
    };

    // 5. Llamar a la API de generación de link
    const linkResp = await axios.post(
      "https://sandbox-api-pw.izipay.pe/paymentlink/api/v1/process/generate",
      body,
      {
        headers: {
          "Content-Type": "application/json",
          transactionId,
          Authorization: token,
        },
        timeout: 10000,
      }
    );
    const data = linkResp.data;
    if (data.code === "00" && data.response?.urL_PaymentLink) {
      return json({ success: true, message: data.messageFriendly || "Link generado correctamente", url: data.response.urL_PaymentLink });
    } else {
      return json({ success: false, message: data.message || "Error al generar el link", debug: data });
    }
  } catch (error) {
    return json({ success: false, message: error.message, debug: error.response?.data || error });
  }
};

export default function IzipayLinkPage() {
  const { orders } = useLoaderData();
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id || "");
  const [manualOrderId, setManualOrderId] = useState("");
  const [form, setForm] = useState({
    amount: "",
    currency: "PEN",
    customerName: "",
    customerEmail: "",
    description: "",
  });
  const [linkResult, setLinkResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("selector");
  const fetcher = useFetcher();

  useEffect(() => {
    if (mode === "selector" && selectedOrderId) {
      const order = orders.find((o) => o.id === selectedOrderId);
      if (order) {
        setForm({
          amount: order.amount,
          currency: order.currency,
          customerName: order.name, // Usar el nombre del pedido como identificador
          customerEmail: "",
          description: order.description,
        });
      }
    }
  }, [selectedOrderId, mode, orders]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLinkResult(null);
    fetcher.submit(
      {
        ...form,
        orderId: mode === "selector" ? selectedOrderId : manualOrderId,
      },
      { method: "post" }
    );
  };

  useEffect(() => {
    if (fetcher.data) {
      setLinkResult(fetcher.data);
      setLoading(false);
    }
  }, [fetcher.data]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0e7ff 0%, #f0fdfa 100%)', padding: '40px 0' }}>
      <Page>
        <TitleBar title="Generar Link de Pago Izipay" />
        <Layout>
          <Layout.Section>
            <Card sectioned style={{ maxWidth: 700, margin: '40px auto', borderRadius: 18, boxShadow: '0 8px 32px #0002', border: '2px solid #6366f1', background: 'rgba(255,255,255,0.97)' }}>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Selecciona un pedido pendiente o borrador, o ingresa uno manualmente</Text>
                <InlineStack gap="400">
                  <Button primary={mode === "selector"} onClick={() => setMode("selector")}>Selector de pedidos</Button>
                  <Button primary={mode === "manual"} onClick={() => setMode("manual")}>Ingresar manualmente</Button>
                </InlineStack>
                {mode === "selector" ? (
                  <Select
                    label="Pedido o borrador"
                    options={orders.map((o) => ({ label: `${o.name} (${o.type === "draft" ? "Borrador" : "Pedido"})`, value: o.id }))}
                    value={selectedOrderId}
                    onChange={setSelectedOrderId}
                  />
                ) : (
                  <TextField
                    label="OrderId/CheckoutId manual"
                    value={manualOrderId}
                    onChange={setManualOrderId}
                    autoComplete="off"
                  />
                )}
                <form onSubmit={handleGenerate}>
                  <TextField label="Monto" value={form.amount} onChange={(v) => handleChange("amount", v)} autoComplete="off" />
                  <TextField label="Moneda" value={form.currency} onChange={(v) => handleChange("currency", v)} autoComplete="off" />
                  {/* Ocultar campos de cliente si no hay datos disponibles */}
                  {/* <TextField label="Nombre del cliente" value={form.customerName} onChange={(v) => handleChange("customerName", v)} autoComplete="off" /> */}
                  {/* <TextField label="Email del cliente" value={form.customerEmail} onChange={(v) => handleChange("customerEmail", v)} autoComplete="off" /> */}
                  <TextField label="Descripción" value={form.description} onChange={(v) => handleChange("description", v)} autoComplete="off" multiline />
                  <Box paddingBlockStart="200">
                    <Button submit primary loading={loading}>Generar Link de Pago</Button>
                  </Box>
                </form>
                {loading && <Spinner accessibilityLabel="Cargando" size="large" />}
                {linkResult && (
                  <Banner status={linkResult.success ? "success" : "critical"} title={linkResult.success ? "¡Link generado!" : "Error"}>
                    <Text as="p" variant="bodyMd" style={{ fontWeight: 600, color: linkResult.success ? '#15803d' : '#dc2626' }}>
                      {linkResult.message}
                    </Text>
                    {linkResult.url && (
                      <Box paddingBlockStart="100">
                        <Text as="p" variant="bodySm" color="subdued">
                          <b>Link:</b> <a href={linkResult.url} target="_blank" rel="noopener noreferrer">{linkResult.url}</a>
                        </Text>
                      </Box>
                    )}
                  </Banner>
                )}
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    </div>
  );
} 