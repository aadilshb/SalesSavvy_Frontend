import React from "react";
import { Header } from "../Header";
import { Footer } from "../Footer";
import "./PageStyles.css";

export default function Terms() {
  return (
    <div className="customer-homepage">
      <Header cartCount={0} username={"Guest"} />
      <main className="page-wrapper">
        <div className="page-box">
          <h1>Terms of Service</h1>
          <p>
            By using SalesSavvy, you agree to comply with the following terms and conditions:
          </p>
          <ol>
            <li>All orders are subject to availability and confirmation.</li>
            <li>Payments must be completed before order shipment unless otherwise stated.</li>
            <li>Prices and offers are subject to change without notice.</li>
            <li>Users are responsible for maintaining confidentiality of their account.</li>
            <li>Misuse of the platform may result in suspension of services.</li>
          </ol>
        </div>
      </main>
      <Footer />
    </div>
  );
}