require('dotenv').config();
const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const cors = require('cors');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));



const db = require('./config/connection');
require('./modules/index');
const userRouter = require('./routers/userRouter');
const forgotPassWordRouter = require('./routers/forgotPassWordRouter');
const purchaseRoutes = require('./routers/purchaseRoutes');

app.use('/api/users', userRouter);
app.use('/api/password', forgotPassWordRouter);
app.use('/purchase', purchaseRoutes);




db.sync().then(() => {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => console.log("Online..."));
}).catch((err) => {
    console.log('Unable to Sync with DB: ' + err.message);
})