
import prisma from "../prisma.js";
import jwt from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
    const autorisation = req.headers.authorization;

    if (!autorisation || !autorisation.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Vous n'êtes pas autorisé à accéder à cette ressource"
        });
    }

    const token = autorisation.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Token manquant"
        });
    }

    try {
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        
        const utilisateur = await prisma.utilisateur.findUnique({
            where: {
                id: decoded.id
            },
            select: {
                id: true,
                nomUtilisateur: true,
                role: true,
                actif: true
            }
        });

        if (!utilisateur || !utilisateur.actif) {
            return res.status(401).json({
                message: "Utilisateur inexistant ou compte désactivé"
            });
        }

    
        req.utilisateur = utilisateur;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Token invalide ou expiré"
        });
    }
};



export const autoriserRoles = (...rolesAutorises) => {
    return (req, res, next) => {

        if (!req.utilisateur) {
            return res.status(401).json({
                message: "Vous devez être connecté"
            });
        }

        if (!rolesAutorises.includes(req.utilisateur.role)) {
            return res.status(403).json({
                message: "Vous n'avez pas les droits nécessaires"
            });
        }

        next();
    };
};
