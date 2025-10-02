import React from "react";
import { Header } from "../Header";
import { Footer } from "../Footer";
import "./PageStyles.css";

export default function Privacy() {
  return (
    <div className="customer-homepage">
      <Header cartCount={0} username={"Guest"} />
      <main className="page-wrapper">
        <div className="page-box">
          <h1>Privacy Policy</h1>
          <p>
            SalesSavvy values your privacy. This policy explains how we collect, 
            use, and protect your personal data.
          </p>

          <h3>Information We Collect</h3>
          <p>
            We collect details such as your name, email, phone, and order history to 
            provide better service.
          </p>

          <h3>How We Use Your Data</h3>
          <ul>
            <li>To process orders and payments</li>
            <li>To improve our product recommendations</li>
            <li>To send promotional offers (if opted in)</li>
          </ul>

          <h3>Your Rights</h3>
          <p>
            You can request access, correction, or deletion of your personal data 
            at any time by contacting our support team.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}