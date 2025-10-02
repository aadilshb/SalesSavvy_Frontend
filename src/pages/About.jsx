import React from "react";
import { Header } from "../Header";
import { Footer } from "../Footer";
import "./PageStyles.css";

export default function About() {
  return (
    <div className="customer-homepage">
      <Header cartCount={0} username={"Guest"} />
      <main className="page-wrapper">
        <div className="page-box">
          <h1>About SalesSavvy</h1>
          <p>
            <b>SalesSavvy</b> is your one-stop shop for fashion, electronics, and lifestyle products.  
            Our mission is simple: to deliver quality items at fair prices with a shopping experience
            that is smooth, fast, and secure.
          </p>
          <p>
            Founded in 2025, SalesSavvy combines technology with trust. We focus on customer satisfaction, 
            transparency, and on-time delivery. Our platform makes shopping fun and hassle-free for everyone.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}