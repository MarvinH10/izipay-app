import { useState } from "react";
import { json } from "@remix-run/node";
import { useLoaderData, useSubmit } from "@remix-run/react";
import { Page, Layout, Card, Button, Text, Banner } from "@shopify/polaris";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
    await authenticate.admin(request);
    return json({});
};

export default function CheckoutPage() {
    const [loading, setLoading] = useState(false);
    const [scriptTag, setScriptTag] = useState(null);
    const submit = useSubmit();

    const installScript = async () => {
        setLoading(true);
        const scriptContent = `
      (function() {
        const script = document.createElement('script');
        script.src = '${window.location.origin}/izipay-checkout.js';
        script.async = true;
        document.head.appendChild(script);
      })();
    `;

        submit(
            {
                action: "install_script",
                script: scriptContent,
            },
            { method: "post" }
        );
        setLoading(false);
    };

    return (
        <Page title="iziPay Integration">
            <Layout>
                <Layout.Section>
                    <Card>
                        <Text variant="headingMd">Configuración del Checkout</Text>
                        <div style={{ marginTop: "1rem" }}>
                            <Button
                                primary
                                loading={loading}
                                onClick={installScript}
                            >
                                Instalar Script de Checkout
                            </Button>
                        </div>
                    </Card>
                </Layout.Section>

                <Layout.Section>
                    <Card>
                        <Text variant="headingMd">Configuración iziPay</Text>
                        <div style={{ marginTop: "1rem" }}>
                            <Text>
                                Configura tus credenciales de iziPay en las variables de entorno:
                            </Text>
                            <ul style={{ marginTop: "0.5rem" }}>
                                <li>IZIPAY_API_KEY</li>
                                <li>IZIPAY_MERCHANT_ID</li>
                                <li>IZIPAY_API_URL</li>
                            </ul>
                        </div>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}

export const action = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const formData = await request.formData();
    const action = formData.get("action");

    if (action === "install_script") {
        const script = formData.get("script");

        try {
            const response = await admin.rest.resources.ScriptTag.save({
                session: admin.session,
                src: `${new URL(request.url).origin}/izipay-checkout.js`,
                event: "onload",
            });

            return json({ success: true, scriptTag: response });
        } catch (error) {
            return json({ success: false, error: error.message });
        }
    }

    return json({ success: false });
};