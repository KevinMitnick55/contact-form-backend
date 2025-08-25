// index.js

// 1. Import necessary packages
// 'express' is for creating the server
// 'nodemailer' is for sending emails
// 'cors' allows our website (frontend) to talk to this server (backend)
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

// 2. Initialize the app
const app = express();
// Render will provide the PORT number, or we use 3001 for local testing
const port = process.env.PORT || 3001; 

// 3. Set up Middleware
// This allows the server to accept requests from any website.
app.use(cors()); 
// This allows the server to understand the JSON data sent from the form.
app.use(express.json()); 

// 4. Create the main route for handling form submissions
// When the website sends data to '/send-message', this code will run.
app.post('/send-message', (req, res) => {
    
    // Check if we have the required environment variables set up on Render
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error('ERROR: Email credentials are not set in environment variables.');
        return res.status(500).send('Server configuration error.');
    }

    // 5. Set up the email transporter
    // This is the service that will send the email. We are using Gmail here.
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER, // The email address you set on Render
            pass: process.env.EMAIL_PASS  // The 16-digit App Password you set on Render
        }
    });

    // 6. Get the form data from the incoming request
    const { name, email, phone, investment, message } = req.body;

    // 7. Define the email's content
    const mailOptions = {
        from: `"${name}" <${process.env.EMAIL_USER}>`, // Use your email here but show sender's name
        replyTo: email, // When you hit "reply" in your inbox, it will go to the user's email
        to: process.env.EMAIL_USER, // The email will be sent to yourself
        subject: `New Inquiry from ${name} via Triple Six Assets Website`,
        html: `
            <h2>You have a new contact form submission:</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Investment Focus:</strong> ${investment}</p>
            <hr>
            <h3>Message:</h3>
            <p>${message}</p>
        `
    };

    // 8. Send the email
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            // If there was an error (e.g., wrong password), log it and send an error response
            console.error('Error sending email:', error);
            res.status(500).send('Failed to send message. Please check server logs.');
        } else {
            // If the email sent successfully, log it and send a success response
            console.log('Email sent successfully: ' + info.response);
            res.status(200).send('Message sent successfully!');
        }
    });
});

// 9. Start the server
// This makes the application listen for requests.
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});