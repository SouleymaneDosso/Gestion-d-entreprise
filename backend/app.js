import express from "express";
import cors from "cors";
import "dotenv/config";
import utilisateurRoutes from "./routes/atelier.routes.js";
const app = express();

app.use(express.json());



    const allowedOrigins = [
        "http://localhost:5173"
    ];

    app.use(cors({
       origin: function (origin, callback) {
        if(!origin) return callback(null , true);

        if(allowedOrigins.includes(origin)){
            return callback(null , true)
        };
        return callback(null, false)
       }
    }));
    app.use("/api", utilisateurRoutes);

    export default app;