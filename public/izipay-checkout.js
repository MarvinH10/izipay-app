(function() {
  'use strict';

  function createIziPayModal() {
    const modal = document.createElement('div');
    modal.id = 'izipay-modal';
    modal.style.cssText = `
      position: fixed; z-index: 9999; left: 0; top: 0; width: 100vw; height: 100vh;
      background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;`;
    modal.innerHTML = `
      <div style="background: #fff; border-radius: 18px; max-width: 420px; width: 95vw; box-shadow: 0 8px 32px #0002; border: 2px solid #6366f1; padding: 32px 24px 24px 24px; position: relative; font-family: inherit;">
        <button id="izipay-modal-close" style="position: absolute; top: 12px; right: 16px; background: none; border: none; font-size: 22px; color: #6366f1; cursor: pointer;">&times;</button>
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 18px;">
          <img src="https://izipay.pe/sites/default/files/2022-09/izipay-logo.svg" alt="IziPayment" style="height: 38px;">
          <span style="font-size: 1.3rem; font-weight: 700; color: #6366f1;">IziPayment</span>
        </div>
        <div style="margin-bottom: 18px;">
          <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 8px; color: #334155;">Pago seguro con tarjeta, efectivo y transferencia</div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg" alt="Visa" style="height: 22px;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" style="height: 22px;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo_%282018%29.svg" alt="Amex" style="height: 22px;">
            <span style="font-size: 0.95rem; color: #64748b;">+2</span>
          </div>
          <div style="background: #f1f5f9; border-radius: 8px; padding: 12px; font-size: 0.98rem; color: #334155; margin-bottom: 8px;">
            Después de hacer clic en <b>Pagar ahora</b>, serás redirigido a IziPay para completar tu compra de forma segura.
          </div>
        </div>
        <div style="margin-bottom: 18px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="radio" name="izipay-method" value="card" checked style="accent-color: #6366f1;"> Pago seguro con tarjeta, efectivo y transferencia
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; margin-top: 6px;">
            <input type="radio" name="izipay-method" value="yape"> Paga con Yape o Plin
          </label>
        </div>
        <div style="margin-bottom: 18px;">
          <label style="font-size: 0.98rem; color: #64748b;">Dirección de facturación</label>
          <div style="background: #f8fafc; border-radius: 6px; padding: 8px 12px; font-size: 0.97rem; color: #334155; margin-top: 4px;">La misma dirección de envío</div>
        </div>
        <button id="izipay-pay-btn" style="background: linear-gradient(90deg,#6366f1,#0ea5e9); color: #fff; border: none; border-radius: 8px; padding: 14px 0; width: 100%; font-size: 1.1rem; font-weight: 600; cursor: pointer; margin-top: 8px;">Pagar ahora</button>
        <div id="izipay-modal-error" style="color: #dc2626; font-size: 0.98rem; margin-top: 10px; display: none;"></div>
      </div>
    `;
    return modal;
  }

  function showIziPayModal(cartData) {
    if (document.getElementById('izipay-modal')) return;
    const modal = createIziPayModal();
    document.body.appendChild(modal);
    document.getElementById('izipay-modal-close').onclick = () => modal.remove();
    document.getElementById('izipay-pay-btn').onclick = async function() {
      this.disabled = true;
      this.textContent = 'Procesando...';
      document.getElementById('izipay-modal-error').style.display = 'none';
      try {
        const paymentData = {
          amount: cartData.total_price / 100,
          currency: 'PEN',
          customer_email: getCustomerEmail(),
          customer_name: getCustomerName(),
          order_id: generateOrderId(),
          items: cartData.items.map(item => ({
            name: item.title,
            quantity: item.quantity,
            price: item.price / 100
          }))
        };
        const response = await fetch('/api/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(paymentData)
        });
        const result = await response.json();
        if (result.success) {
          window.location.href = result.payment_url;
        } else {
          document.getElementById('izipay-modal-error').textContent = 'Error al procesar el pago';
          document.getElementById('izipay-modal-error').style.display = 'block';
          this.disabled = false;
          this.textContent = 'Pagar ahora';
        }
      } catch (error) {
        document.getElementById('izipay-modal-error').textContent = 'Error de conexión';
        document.getElementById('izipay-modal-error').style.display = 'block';
        this.disabled = false;
        this.textContent = 'Pagar ahora';
      }
    };
  }

  function createIziPayButton() {
    const button = document.createElement('button');
    button.id = 'izipay-checkout-btn';
    button.textContent = 'IziPayment';
    button.className = 'btn btn-primary izipay-btn';
    button.style.cssText = `
      background: linear-gradient(90deg,#6366f1,#0ea5e9);
      color: white;
      border: none;
      padding: 12px 24px;
      margin: 10px 0;
      border-radius: 8px;
      cursor: pointer;
      font-size: 17px;
      font-weight: 600;
      width: 100%;
      box-shadow: 0 2px 8px #6366f133;
      letter-spacing: 0.5px;
    `;
    button.onclick = async function(e) {
      e.preventDefault();
      try {
        const cartData = await fetch('/cart.js').then(r => r.json());
        showIziPayModal(cartData);
      } catch (error) {
        alert('No se pudo obtener el carrito.');
      }
    };
    return button;
  }

  function getCustomerEmail() {
    return document.querySelector('input[name*="email"]')?.value || '';
  }

  function getCustomerName() {
    const firstName = document.querySelector('input[name*="first_name"]')?.value || '';
    const lastName = document.querySelector('input[name*="last_name"]')?.value || '';
    return `${firstName} ${lastName}`.trim();
  }

  function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  function insertButton() {
    const checkoutBtn = document.querySelector('[name="add"], .btn--checkout, [type="submit"]');
    if (checkoutBtn && !document.getElementById('izipay-checkout-btn')) {
      const iziPayBtn = createIziPayButton();
      checkoutBtn.parentNode.insertBefore(iziPayBtn, checkoutBtn);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', insertButton);
  } else {
    insertButton();
  }

  const observer = new MutationObserver(insertButton);
  observer.observe(document.body, { childList: true, subtree: true });

})();