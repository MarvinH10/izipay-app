import { json } from "@remix-run/node";
import axios from "axios";

export const action = async ({ request }) => {
  try {
    const body = await request.json();
    const {
      merchantCode = "4004345",
      publicKey = "VErethUtraQuxas57wuMuquprADrAHAb",
    } = body;

    const transactionId = Date.now().toString();
    const orderNumber = merchantCode;
    const apiUrl = "https://sandbox-api-pw.izipay.pe/security/v1/Token/Generate";

    const response = await axios.post(
      apiUrl,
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

    if (response.data && response.data.code === "00" && response.data.response?.token) {
      return json({ success: true, message: "Conexión exitosa con el sandbox de Izipay.", token: response.data.response.token });
    } else {
      return json({ success: false, error: "Respuesta inesperada de Izipay", debug: response.data });
    }
  } catch (error) {
    console.error('IZIPAY ERROR:', error);
    let msg = error.response?.data?.message || error.message || "Error desconocido";
    return json({ success: false, error: msg, debug: error.response?.data || error });
  }
};

export const loader = () => json({ error: "Método no permitido" }, { status: 405 }); 