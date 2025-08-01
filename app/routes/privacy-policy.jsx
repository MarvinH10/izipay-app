import { Page, Card, Text, BlockStack, AppProvider as PolarisAppProvider, Box } from "@shopify/polaris";
import polarisTranslations from "@shopify/polaris/locales/es.json";

export const loader = () => null;

export default function PrivacyPolicy() {
  return (
    <PolarisAppProvider i18n={polarisTranslations}>
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e0e7ff 0%, #f0fdfa 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 0',
      }}>
        <Card
          sectioned
          style={{
            maxWidth: 700,
            margin: '40px auto',
            borderRadius: 18,
            boxShadow: '0 8px 32px #0002',
            border: '2px solid #6366f1',
            background: 'rgba(255,255,255,0.97)'
          }}
        >
          <BlockStack gap="500">
            <Box paddingBlockEnd="200" display="flex" alignItems="center" justifyContent="center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                <defs>
                  <linearGradient id="shieldGradient" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6366f1" />
                    <stop offset="1" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                <path d="M24 4L8 10V20C8 33 24 44 24 44C24 44 40 33 40 20V10L24 4Z" fill="url(#shieldGradient)" stroke="#6366f1" strokeWidth="2"/>
                <path d="M24 22V28" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="24" cy="18" r="2" fill="#fff"/>
              </svg>
            </Box>
            <Text as="h1" variant="headingXl" alignment="center" fontWeight="bold">
              Política de Privacidad – Izipay App
            </Text>
            <Text as="p" variant="bodyMd" alignment="center" color="subdued">
              En Izipay App, nos comprometemos a proteger la privacidad de los comerciantes y sus clientes. Esta política describe cómo recopilamos, usamos y protegemos los datos personales a los que accedemos a través de la plataforma Shopify.
            </Text>
            <Section title="1. Datos que recopilamos" color="#f1f5f9">
              Solo recopilamos los datos mínimos necesarios para el funcionamiento de la app, incluyendo:<br/>
              - Información de pedidos y borradores de pedidos (Draft Orders)<br/>
              - Datos de contacto del cliente (nombre, email) asociados a los pedidos<br/>
              - Información de la tienda (nombre, dominio)
            </Section>
            <Section title="2. Finalidad del uso de datos" color="#f0fdfa">
              Utilizamos estos datos exclusivamente para:<br/>
              - Generar enlaces de pago a través de Izipay<br/>
              - Mostrar información relevante al comerciante dentro de la app
            </Section>
            <Section title="3. Consentimiento y derechos" color="#f1f5f9">
              Respetamos las decisiones de consentimiento de los clientes y comerciantes. Si un cliente solicita la eliminación o restricción de sus datos, cumpliremos con dicha solicitud.
            </Section>
            <Section title="4. Retención y eliminación de datos" color="#f0fdfa">
              Conservamos los datos personales solo durante el tiempo necesario para cumplir con la finalidad mencionada. Si un comerciante desinstala la app, eliminaremos todos los datos personales asociados en un plazo máximo de 30 días.
            </Section>
            <Section title="5. Seguridad y encriptación" color="#f1f5f9">
              Protegemos los datos personales mediante cifrado en tránsito (HTTPS) y, si corresponde, en reposo. No compartimos ni vendemos datos personales a terceros.
            </Section>
            <Section title="6. Contacto" color="#f0fdfa">
              Para cualquier consulta sobre privacidad, puedes contactarnos en: <a href="mailto:tu-email@dominio.com">tu-email@dominio.com</a>
            </Section>
          </BlockStack>
        </Card>
      </div>
    </PolarisAppProvider>
  );
}

function Section({ title, color, children }) {
  return (
    <Box padding="400" background={color} borderRadius="300" marginBlockEnd="200">
      <Text as="h2" variant="headingMd" fontWeight="semibold" color="primary">
        {title}
      </Text>
      <Text as="p" variant="bodyMd" style={{ marginTop: 8 }}>
        {children}
      </Text>
    </Box>
  );
} 