
import { useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";


const Main = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  background: #f8fafc;
  font-family: "Inter", sans-serif;
  overflow: hidden;

  @media (max-width: 850px) {
    grid-template-columns: 1fr;
  }
`;

// ====== PARTIE VISUELLE ======

const VisualPanel = styled.section`
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 55px;
  color: white;
  background: linear-gradient(145deg, #102c64, #07172f 65%, #092b42);

  @media (max-width: 850px) {
    display: none;
  }
`;

const Glow = styled.div`
  position: absolute;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  filter: blur(65px);
  opacity: 0.45;
  pointer-events: none;
`;

const Orb = styled(motion.div)`
  position: absolute;
  width: 270px;
  height: 270px;
  top: 27%;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 50%;
  background:
    radial-gradient(circle at 30% 25%, #ffffff 0%, #facc15 8%,
    #f97316 28%, #dc2626 55%, #102c64 75%);
  box-shadow:
    inset -25px -25px 55px rgba(0, 0, 0, 0.5),
    0 0 70px rgba(249, 115, 22, 0.3);
`;

const Orbit = styled.div`
  position: absolute;
  width: 390px;
  height: 130px;
  top: 36%;
  left: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
  transform: translateX(-50%) rotate(-25deg);
  box-shadow: 0 0 25px rgba(45, 212, 191, 0.2);
`;

const Brand = styled.div`
  position: relative;
  z-index: 2;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 2px;

  span {
    color: #facc15;
  }
`;

const VisualText = styled.div`
  position: relative;
  z-index: 2;
  max-width: 500px;

  h1 {
    font-size: clamp(35px, 4vw, 58px);
    line-height: 1.08;
    letter-spacing: -2px;
    margin-bottom: 22px;
  }

  p {
    color: #cbd5e1;
    line-height: 1.8;
    font-size: 15px;
    max-width: 420px;
  }

  strong {
    color: #5eead4;
  }
`;

const VisualFooter = styled.p`
  position: relative;
  z-index: 2;
  color: #94a3b8;
  font-size: 12px;
`;

// ====== PARTIE CONNEXION ======

const LoginPanel = styled.section`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px 24px;
`;

const Container = styled(motion.div)`
  width: 100%;
  max-width: 430px;
  padding: 25px 10px;
`;

const Eyebrow = styled.p`
  color: #dc4b25;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 11px;
  font-weight: 800;
  margin-bottom: 15px;
`;

const Title = styled.h2`
  color: #172554;
  font-size: 34px;
  letter-spacing: -1.5px;
  margin-bottom: 12px;
`;

const Subtitle = styled.p`
  color: #64748b;
  font-size: 14px;
  line-height: 1.7;
  margin-bottom: 35px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 9px;
`;

const Label = styled.label`
  color: #334155;
  font-size: 13px;
  font-weight: 700;
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 16px;
  border-radius: 13px;
  border: 1px solid #e2e8f0;
  outline: none;
  background: white;
  color: #172554;
  font-size: 14px;
  transition: 0.25s;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    border-color: #e45b32;
    box-shadow: 0 0 0 4px rgba(228, 91, 50, 0.12);
  }
`;

const Button = styled(motion.button)`
  width: 100%;
  padding: 17px;
  margin-top: 5px;
  border: none;
  border-radius: 13px;
  background: linear-gradient(110deg, #e34b2b, #f97316);
  color: white;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 12px 25px rgba(227, 75, 43, 0.2);

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.p`
  padding: 12px;
  border-radius: 10px;
  background: #fff1f2;
  color: #be123c;
  font-size: 13px;
`;

const Footer = styled.p`
  margin-top: 35px;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
`;

// ====== APPLICATION ======

function App() {
  const [identifiant, setIdentifiant] = useState("");
  const [motpasse, setMotpasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);

    try {
      const res = await fetch(
        "http://localhost:3000/api/connexion",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nomUtilisateur: identifiant,
            motDePasse: motpasse,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Identifiant ou mot de passe incorrect."
        );
      }

      const destinations = {
        ADMIN: "/admin",
        RESPONSABLE_ATELIER: "/responsable-atelier",
        RESPONSABLE_EQUIPE: "/responsable-equipe",
        OPERATEUR: "/operateur",
      };

      const destination = destinations[data.utilisateur?.role];

      if (!destination) {
        throw new Error(
          "Ce compte ne possède pas encore d'espace accessible."
        );
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem(
        "utilisateur",
        JSON.stringify(data.utilisateur)
      );

      navigate(destination, { replace: true });
    } catch (error) {
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  };

  return (
    <Main>
      <VisualPanel>
        <Glow
          style={{
            background: "#f97316",
            top: "15%",
            left: "10%",
          }}
        />

        <Glow
          style={{
            background: "#0d9488",
            bottom: "10%",
            right: "5%",
          }}
        />

        <Brand>
          GS<span>.</span> INDUSTRIE
        </Brand>

        <Orbit />

        <Orb
          animate={{
            y: [0, -18, 0],
            rotate: [0, 8, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <VisualText>
          <h1>
            L'industrie
            <br />
            entre dans
            <br />
            une nouvelle
            <br />
            dimension.
          </h1>

          <p>
            Une plateforme intelligente pour piloter
            votre production, vos équipes et vos
            ressources avec <strong>précision</strong>.
          </p>
        </VisualText>

        <VisualFooter>
          Gestion industrielle · Version 1.0
        </VisualFooter>
      </VisualPanel>

      <LoginPanel>
        <Container
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <Eyebrow>Accès sécurisé à votre espace</Eyebrow>

          <Title>Bon retour.</Title>

          <Subtitle>
            Connectez-vous pour accéder à votre espace
            de gestion industrielle.
          </Subtitle>

          <Form onSubmit={handleSubmit}>
            <Field>
              <Label htmlFor="identifiant">Identifiant</Label>

              <Input
                id="identifiant"
                type="text"
                placeholder="Votre identifiant"
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                autoComplete="username"
                required
              />
            </Field>

            <Field>
              <Label htmlFor="motpasse">Mot de passe</Label>

              <Input
                id="motpasse"
                type="password"
                placeholder="Votre mot de passe"
                value={motpasse}
                onChange={(e) => setMotpasse(e.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>

            {erreur && <ErrorMessage>{erreur}</ErrorMessage>}

            <Button
              type="submit"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={chargement}
            >
              {chargement ? "Connexion en cours..." : "Se connecter →"}
            </Button>
          </Form>

          <Footer>
            Réalisé par Dosso Souleymane
          </Footer>
        </Container>
      </LoginPanel>
    </Main>
  );
}

export default App;
