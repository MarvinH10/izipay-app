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
  Grid,
  Tooltip,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import React, { useState, useEffect, useRef } from "react";

const CREDENTIALS_KEY = "izipay-sandbox-credentials";

const initialCredentials = [
  {
    key: "merchantCode",
    label: "Código del Comercio",
    value: "",
    multiline: false,
  },
  {
    key: "publicKey",
    label: "Clave API Nuevo Botón de Pagos",
    value: "",
    multiline: false,
  },
  {
    key: "hashKey",
    label: "Clave HASH",
    value: "",
    multiline: false,
  },
  {
    key: "publicCert",
    label: "Clave pública Izipay",
    value: "",
    multiline: true,
  },
];

export default function IzipayCredentialsPage() {
  const [credentials, setCredentials] = useState(initialCredentials);
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const tokenRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CREDENTIALS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCredentials(parsed);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
  }, [credentials]);

  const handleChange = (idx, newValue) => {
    setCredentials((prev) =>
      prev.map((cred, i) => (i === idx ? { ...cred, value: newValue } : cred))
    );
  };

  const validate = () => {
    const newErrors = {};
    credentials.forEach((cred) => {
      if (!cred.value.trim()) newErrors[cred.key] = "Obligatorio";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const testConnection = async () => {
    if (!validate()) return;
    setLoading(true);
    setTestResult(null);
    try {
      const body = {
        merchantCode: credentials.find((c) => c.key === "merchantCode").value,
        publicKey: credentials.find((c) => c.key === "publicKey").value,
      };
      const res = await fetch("/app/api/izipay-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setTestResult(data);
      setCopied(false);
    } catch (error) {
      setTestResult({ success: false, error: "Error de red o del servidor", debug: error });
    }
    setLoading(false);
  };

  const handleCopyToken = () => {
    if (testResult?.token) {
      navigator.clipboard.writeText(testResult.token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePaste = async (idx) => {
    try {
      const text = await navigator.clipboard.readText();
      handleChange(idx, text);
    } catch {}
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e0e7ff 0%, #f0fdfa 100%)',
      padding: '40px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Page title="Credenciales Izipay">
        <Box paddingBlockEnd="200">
          <Text as="p" variant="bodySm" color="subdued">
            Esta app accede únicamente a los datos mínimos necesarios (pedidos, borradores de pedidos y datos de contacto del cliente) para generar enlaces de pago Izipay. No utilizamos los datos para otros fines ni los compartimos con terceros. Puedes consultar nuestra <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Política de Privacidad</a> para más información.
          </Text>
        </Box>
        <TitleBar title="Credenciales de Sandbox Izipay" />
        <Layout>
          <Layout.Section>
            <Card
              sectioned
              style={{
                maxWidth: 700,
                margin: '40px auto',
                borderRadius: 18,
                boxShadow: '0 8px 32px #0002',
                border: '2px solid #6366f1',
                background: 'rgba(255,255,255,0.97)',
              }}
            >
              <BlockStack gap="400">
                <Text as="p" variant="bodyMd" color="subdued" style={{ fontWeight: 500, fontSize: 18 }}>
                  Solo para uso de desarrolladores. No compartir en producción.
                </Text>
                <Grid columns={{ xs: 1, sm: 1, md: 2, lg: 2 }} gap="400">
                  {credentials.map((cred, idx) => (
                    <Box key={cred.label} paddingBlockEnd="100" style={{ gridColumn: cred.multiline ? '1 / -1' : undefined }}>
                      <TextField
                        label={cred.label}
                        value={cred.value}
                        onChange={(val) => handleChange(idx, val)}
                        multiline={cred.multiline}
                        autoComplete="off"
                        error={errors[cred.key]}
                        connectedRight={
                          <Button
                            size="slim"
                            onClick={() => handlePaste(idx)}
                            variant="tertiary"
                            accessibilityLabel={`Pegar en ${cred.label}`}
                          >
                            Pegar
                          </Button>
                        }
                        style={{ fontFamily: 'monospace', fontSize: 15 }}
                      />
                    </Box>
                  ))}
                </Grid>
                <Box paddingBlockStart="200">
                  <InlineStack gap="300">
                    <Button onClick={testConnection} loading={loading} primary size="large">
                      Probar conexión
                    </Button>
                  </InlineStack>
                </Box>
                {loading && <Spinner accessibilityLabel="Cargando" size="large" />}
                {testResult && (
                  <Banner
                    status={testResult.success ? "success" : "critical"}
                    title={testResult.success ? "¡Conexión exitosa con Izipay!" : "Error al conectar con Izipay"}
                  >
                    <Text as="p" variant="bodyMd" style={{ fontWeight: 600, color: testResult.success ? '#15803d' : '#dc2626' }}>
                      {testResult.success ? '¡Todo OK! Sandbox responde.' : testResult.error}
                    </Text>
                    {testResult.token && (
                      <Box paddingBlockStart="100">
                        <Tooltip content={copied ? "¡Copiado!" : "Copiar token"} preferredPosition="above">
                          <Text as="p" variant="bodySm" color="subdued" style={{ cursor: 'pointer', userSelect: 'all' }} onClick={handleCopyToken} ref={tokenRef}>
                            <b>Token:</b>
                            <pre style={{
                              background: '#f1f5f9',
                              color: '#334155',
                              borderRadius: 8,
                              padding: 12,
                              marginTop: 8,
                              fontSize: 13,
                              overflowX: 'auto',
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-all',
                            }}>{testResult.token}</pre>
                          </Text>
                        </Tooltip>
                      </Box>
                    )}
                    {testResult.debug && (
                      <Box paddingBlockStart="100">
                        <Text as="p" variant="bodySm" color="subdued">
                          <b>Debug info:</b>
                          <pre style={{
                            background: '#f1f5f9',
                            color: '#334155',
                            borderRadius: 8,
                            padding: 12,
                            marginTop: 8,
                            fontSize: 13,
                            overflowX: 'auto',
                          }}>{typeof testResult.debug === 'string' ? testResult.debug : JSON.stringify(testResult.debug, null, 2)}</pre>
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