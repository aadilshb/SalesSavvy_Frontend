import React from "react";
import { Header } from "../Header";
import { Footer } from "../Footer";
import "./PageStyles.css";

export default function Contact() {
  return (
    <div className="customer-homepage">
      <Header cartCount={0} username={"Guest"} />
      <main className="page-wrapper">
        <div className="page-box">
          <h1>Contact Us</h1>
          <p>
            We’d love to hear from you! Whether it’s questions, feedback, or support, 
            our team is here to help.
          </p>
          <ul>
            <li>Email: <a href="mailto:support@salessavvy.com">support@salessavvy.com</a></li>
            <li>Phone: +91 9999999999</li>
            <li>Address: SalesSavvy HQ, Kochi, Kerala</li>
          </ul>

          <form>
            <input type="text" placeholder="Your Name" required />
            <input type="email" placeholder="Your Email" required />
            <textarea placeholder="Your Message" rows="5" required />
            <button type="submit">Send Message</button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}