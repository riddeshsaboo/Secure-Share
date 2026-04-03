import React from "react";
import "./Card.css";

export const Card = ({ heading, desc, color, onClick }) => {
  return (
    <div className="card-container">
      <div className={`card ${color}`}>
        <div className="card-title">{heading}</div>
        <div className="card-desc">{desc}</div>

        <button onClick={onClick}>Go</button>
      </div>
    </div>
  );
};