import { json } from "@remix-run/node";
import axios from "axios";

export async function action({ request }) {
    if (request.method !== "POST") {
        return json({ error: "Method not allowed" }, { status: 405 });
    }

    try {
        const { amount, currency, customer_email, customer_name, order_id, items } = await request.json();

        const iziPayData = {
            amount: amount * 100,
            currency: currency || "PEN",
            orderId: order_id,
            customer: {
                email: customer_email,
                name: customer_name
            },
            items: items,
            returnUrl: `${new URL(request.url).origin}/payment/success`,
            cancelUrl: `${new URL(request.url).origin}/payment/cancel`
        };

        const iziPayResponse = await axios.post(
            `${process.env.IZIPAY_API_URL}/payment/create`,
            iziPayData,
            {
                headers: {
                    'Authorization': `Bearer ${process.env.IZIPAY_API_KEY}`,
                    'Content-Type': 'application/json',
                    'X-Merchant-ID': process.env.IZIPAY_MERCHANT_ID
                }
            }
        );

        return json({
            success: true,
            payment_url: iziPayResponse.data.payment_url,
            payment_id: iziPayResponse.data.payment_id
        });

    } catch (error) {
        console.error('Error creando pago:', error);
        return json({ success: false, error: 'Error al crear el pago' }, { status: 500 });
    }
}