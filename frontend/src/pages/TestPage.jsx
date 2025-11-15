import React from 'react';

const TestPage = () => {
  return (
    <div style={{
      backgroundColor: 'white',
      color: 'black',
      padding: '50px',
      fontSize: '30px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{
        backgroundColor: 'red',
        color: 'white',
        padding: '20px',
        border: '5px solid black',
        fontSize: '40px',
        textAlign: 'center'
      }}>
        🚨 TEST PAGE - CAN YOU SEE THIS? 🚨
      </h1>
      
      <div style={{
        backgroundColor: 'yellow',
        color: 'black',
        padding: '20px',
        margin: '20px 0',
        border: '3px solid black',
        fontSize: '25px'
      }}>
        ✅ If you can see this yellow box, React is working!
      </div>
      
      <div style={{
        backgroundColor: 'green',
        color: 'white',
        padding: '20px',
        margin: '20px 0',
        border: '3px solid black',
        fontSize: '25px'
      }}>
        ✅ If you can see this green box, CSS is working!
      </div>
      
      <button 
        onClick={() => alert('JavaScript is working!')}
        style={{
          backgroundColor: 'blue',
          color: 'white',
          padding: '20px 40px',
          fontSize: '25px',
          border: '3px solid black',
          cursor: 'pointer',
          margin: '20px 0'
        }}
      >
        🔵 CLICK ME TO TEST JAVASCRIPT
      </button>
      
      <div style={{
        backgroundColor: 'purple',
        color: 'white',
        padding: '20px',
        margin: '20px 0',
        border: '3px solid black',
        fontSize: '20px'
      }}>
        Current time: {new Date().toString()}
      </div>
      
      <div style={{
        backgroundColor: 'orange',
        color: 'black',
        padding: '20px',
        margin: '20px 0',
        border: '3px solid black',
        fontSize: '20px'
      }}>
        🎯 GREETING TEST: Good Night, User! 🌙
      </div>
    </div>
  );
};

export default TestPage;
