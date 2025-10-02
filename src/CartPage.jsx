/* CartPage.jsx */
import React, { useEffect, useState, useCallback } from "react";
import "./CartPage.css";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useNavigate } from "react-router-dom";

const ADDRESS_LS_KEY = "salesSavvy_delivery_address";
const DEFAULT_ADDRESS = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  phone: "",
};

const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [overallPrice, setOverallPrice] = useState(0);
  const [username, setUsername] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const [address, setAddress] = useState(DEFAULT_ADDRESS);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressErrors, setAddressErrors] = useState({});
  const navigate = useNavigate(); // To redirect users after successful payment
  const API_BASE = "http://localhost:9090";

  // Fetch cart items from server and normalize the shape
  const fetchCartItems = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/cart/items`, {
        credentials: "include",
      });
      if (!response.ok) {
        const txt = await response.text().catch(() => "");
        throw new Error("Failed to fetch cart items: " + txt);
      }
      const data = await response.json();

      // Attempt to extract username from various possible keys the backend might send
      const possibleUsername =
        data?.username || data?.user?.username || data?.cart?.username || "";
      setUsername(possibleUsername || "");

      // Normalize product objects: ensure productId, product_id, quantity, price_per_unit, total_price are numeric
      const rawProducts =
        (data?.cart && (data.cart.products || data.cart.items)) ||
        data?.products ||
        [];

      const normalizedProducts = (rawProducts || []).map((item) => {
        // item may contain different field names like id/product_id/productId
        const productId =
          item.productId ?? item.product_id ?? item.id ?? item.productID ?? null;

        const quantity =
          Number.isFinite(item.quantity) && item.quantity !== null
            ? Number(item.quantity)
            : Number(item.qty ?? item.count ?? 1);

        // price could come as price_per_unit, pricePerUnit, unit_price, price
        const price_per_unit =
          parseFloat(item.price_per_unit ?? item.pricePerUnit ?? item.unit_price ?? item.price ?? 0) || 0;

        // total price may be provided or computed
        const total_price =
          parseFloat(item.total_price ?? item.totalPrice ?? item.line_total ?? price_per_unit * quantity) || 0;

        return {
          ...item,
          // canonical fields
          productId: Number(productId),
          product_id: Number(productId),
          quantity: Number(quantity),
          price_per_unit: Number(price_per_unit),
          total_price: Number(total_price),
        };
      });

      setCartItems(normalizedProducts);
      setOverallPrice(Number(data?.cart?.overall_total_price ?? data?.overall_total_price ?? normalizedProducts.reduce((s, it) => s + it.total_price, 0)).toFixed(2));
    } catch (error) {
      console.error("Error fetching cart items:", error);
      setCartItems([]);
      setOverallPrice(0);
      setUsername("");
    }
  }, []);

  // Fetch once on mount
  useEffect(() => {
    fetchCartItems();
    // load address from localStorage
    const saved = localStorage.getItem(ADDRESS_LS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setAddress((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.warn("Invalid saved address in localStorage", e);
      }
    }
  }, [fetchCartItems]);

  // Calculate subtotal whenever cart items change
  useEffect(() => {
    const total = cartItems.reduce((acc, item) => acc + Number(item.total_price || 0), 0);
    setSubtotal(total.toFixed(2));
  }, [cartItems]);

  // Remove item from the cart — uses server side then refreshes cart
  const handleRemoveItem = async (productId) => {
    try {
      // Ensure we send numeric id
      const body = { productId: Number(productId) };
      // If username exists, include it (your controller currently expects username in some endpoints)
      if (username) body.username = username;

      const response = await fetch(`${API_BASE}/api/cart/delete`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (response.status === 204 || response.ok) {
        // Re-fetch cart to ensure frontend and backend are consistent
        await fetchCartItems();
      } else {
        const txt = await response.text().catch(() => "");
        throw new Error("Failed to remove item: " + txt);
      }
    } catch (error) {
      console.error("Error removing item:", error);
      alert("Could not remove item from cart. See console for details.");
    }
  };

  // Update quantity of an item — calls backend then refreshes cart
  const handleQuantityChange = async (productId, newQuantity) => {
    try {
      if (newQuantity <= 0) {
        // If zero or negative, remove item
        await handleRemoveItem(productId);
        return;
      }

      const body = { productId: Number(productId), quantity: Number(newQuantity) };
      if (username) body.username = username;

      const response = await fetch(`${API_BASE}/api/cart/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (response.ok) {
        // Re-fetch cart so totals and shapes are authoritative from server
        await fetchCartItems();
      } else {
        const txt = await response.text().catch(() => "");
        throw new Error("Failed to update quantity: " + txt);
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert("Could not update item quantity. See console for details.");
    }
  };

  // Address helpers
  const validateAddress = (addr) => {
    const errs = {};
    if (!addr.fullName || addr.fullName.trim().length < 2) errs.fullName = "Enter full name";
    if (!addr.street || addr.street.trim().length < 3) errs.street = "Enter street/address";
    if (!addr.city || addr.city.trim().length < 2) errs.city = "Enter city";
    if (!addr.state || addr.state.trim().length < 2) errs.state = "Enter state";
    if (!addr.postalCode || addr.postalCode.trim().length < 3) errs.postalCode = "Enter postal code";
    if (!addr.phone || addr.phone.trim().length < 7) errs.phone = "Enter phone";
    return errs;
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    const errs = validateAddress(address);
    setAddressErrors(errs);
    if (Object.keys(errs).length === 0) {
      localStorage.setItem(ADDRESS_LS_KEY, JSON.stringify(address));
      setIsEditingAddress(false);
    }
  };

  const handleCancelAddress = () => {
    const saved = localStorage.getItem(ADDRESS_LS_KEY);
    if (saved) {
      try {
        setAddress(JSON.parse(saved));
      } catch {
        setAddress(DEFAULT_ADDRESS);
      }
    } else {
      setAddress(DEFAULT_ADDRESS);
    }
    setAddressErrors({});
    setIsEditingAddress(false);
  };

  // Razorpay integration for payment — now includes deliveryAddress in request body
  const handleCheckout = async () => {
    try {
      // Ensure address present and valid before checkout
      const errs = validateAddress(address);
      if (Object.keys(errs).length > 0) {
        setAddressErrors(errs);
        setIsEditingAddress(true);
        alert("Please enter a valid delivery address before checkout.");
        return;
      }

      const requestBody = {
        totalAmount: subtotal,
        cartItems: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price_per_unit,
        })),
        deliveryAddress: address,
      };

      // Create Razorpay order via backend
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const t = await response.text().catch(() => "");
        throw new Error("Payment create failed: " + t);
      }

      const razorpayOrderId = await response.text();

      // Open Razorpay checkout interface
      const options = {
        key: "rzp_test_RJ8xsI2u6QWBJG", // Replace with your Razorpay Key ID
        amount: Math.round(parseFloat(subtotal) * 100), // Razorpay expects amount in paise
        currency: "INR",
        name: "SalesSavvy",
        description: "Test Transaction",
        order_id: razorpayOrderId,
        handler: async function (response) {
          try {
            const verifyResponse = await fetch(`${API_BASE}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                deliveryAddress: address,
              }),
            });
            const result = await verifyResponse.text();
            if (verifyResponse.ok) {
              alert("Payment verified successfully!");
              // Optionally clear cart or re-fetch
              await fetchCartItems();
              navigate("/customerhome");
            } else {
              alert("Payment verification failed: " + result);
            }
          } catch (error) {
            console.error("Error verifying payment:", error);
            alert("Payment verification failed. Please try again.");
          }
        },
        prefill: {
          name: username || address.fullName || "",
          email: "test@example.com",
          contact: address.phone || "9999999999",
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      alert("Payment failed. Please try again.");
      console.error("Error during checkout:", error);
    }
  };

  const totalProducts = () =>
    cartItems.reduce((acc, item) => acc + Number(item.quantity || 0), 0);

  const shipping = (5.0 * 74).toFixed(2); // Hardcoded shipping value

  if (cartItems.length === 0) {
    return (
      <div style={{ width: "100vw" }}>
        <Header cartCount={0} username={username} />
        <div className="cart-container">
          <div className="cart-page empty">
            <a
              href="#"
              className="back-button"
              onClick={(e) => {
                e.preventDefault();
                navigate("/customerhome");
              }}
            >
              ← Continue Shopping
            </a>

            <div className="empty-state-card">
              <h2>Your Cart is Empty</h2>
              <p>Add some items to get started!</p>
            </div>
          </div>

          <div className="checkout-section">
            {/* keep the order summary panel visually present (disabled) or you can hide it */}
            <h2>Order Summary</h2>
            <div className="checkout-summary">
              <p style={{ color: "#777" }}>No items in cart</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ width: "100vw" }}>
      <Header cartCount={totalProducts()} username={username} />
      <div className="cart-container">
        <div className="cart-page">
          <a href="#" className="back-button" onClick={(e) => { e.preventDefault(); navigate("/customerhome"); }}>
            ← Continue Shopping
          </a>

          <div className="cart-header">
            <h2 style={{color: "white"}}>Shopping Cart</h2>
            <p>You have {cartItems.length} items in your cart</p>
          </div>

          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.productId ?? item.product_id} className="cart-item">
                <img
                  src={item.image_url || item.image || "https://via.placeholder.com/80?text=No+Image"}
                  alt={item.name}
                />
                <div className="item-details">
                  <div className="item-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-controls">
                      <button onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}>
                        -
                      </button>
                      <span className="quantity-display">{item.quantity}</span>
                      <button onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                    <span className="price">₹{Number(item.total_price).toFixed(2)}</span>
                    <button className="remove-btn" onClick={() => handleRemoveItem(item.productId)}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="checkout-section">
          {/* DELIVERY ADDRESS CARD */}
          <div className="address-card">
            <div className="address-card-header">
              <h3>Delivery Address</h3>
              {!isEditingAddress ? (
                <button className="edit-address-btn" onClick={() => setIsEditingAddress(true)}>
                  Edit
                </button>
              ) : (
                <button className="edit-address-btn" onClick={handleCancelAddress}>
                  Cancel
                </button>
              )}
            </div>

            {!isEditingAddress ? (
              <div className="address-display">
                {address && address.fullName ? (
                  <>
                    <div className="address-line"><strong>{address.fullName}</strong></div>
                    <div className="address-line">{address.street}</div>
                    <div className="address-line">{address.city}, {address.state} - {address.postalCode}</div>
                    <div className="address-line">Phone: {address.phone}</div>
                    <button
                      className="edit-address-quick"
                      onClick={() => setIsEditingAddress(true)}
                    >
                      Change Address
                    </button>
                  </>
                ) : (
                  <>
                    <p className="no-address">No delivery address set.</p>
                    <button className="edit-address-quick" onClick={() => setIsEditingAddress(true)}>
                      Add Delivery Address
                    </button>
                  </>
                )}
              </div>
            ) : (
              <form className="address-form" onSubmit={handleSaveAddress}>
                <label>
                  Full name
                  <input name="fullName" value={address.fullName} onChange={handleAddressChange} />
                  {addressErrors.fullName && <div className="field-error">{addressErrors.fullName}</div>}
                </label>

                <label>
                  Street / Address
                  <input name="street" value={address.street} onChange={handleAddressChange} />
                  {addressErrors.street && <div className="field-error">{addressErrors.street}</div>}
                </label>

                <label>
                  City
                  <input name="city" value={address.city} onChange={handleAddressChange} />
                  {addressErrors.city && <div className="field-error">{addressErrors.city}</div>}
                </label>

                <label>
                  State
                  <input name="state" value={address.state} onChange={handleAddressChange} />
                  {addressErrors.state && <div className="field-error">{addressErrors.state}</div>}
                </label>

                <label>
                  Postal code
                  <input name="postalCode" value={address.postalCode} onChange={handleAddressChange} />
                  {addressErrors.postalCode && <div className="field-error">{addressErrors.postalCode}</div>}
                </label>

                <label>
                  Phone
                  <input name="phone" value={address.phone} onChange={handleAddressChange} />
                  {addressErrors.phone && <div className="field-error">{addressErrors.phone}</div>}
                </label>

                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button type="submit" className="save-address-btn">Save</button>
                  <button type="button" className="cancel-address-btn" onClick={handleCancelAddress}>Cancel</button>
                </div>
              </form>
            )}
          </div>

          <h2>Order Summary</h2>
          <div className="checkout-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>₹{shipping}</span>
            </div>
            <div className="summary-row">
              <span>Total Products</span>
              <span>{totalProducts()}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>₹{(parseFloat(subtotal) + parseFloat(shipping)).toFixed(2)}</span>
            </div>
            <button className="checkout-button" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CartPage;