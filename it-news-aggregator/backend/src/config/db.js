const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Використовуємо змінну з .env
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1); // Зупинити процес, якщо немає зв'язку з БД
    }
};

module.exports = connectDB;