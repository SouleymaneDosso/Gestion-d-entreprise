import { styled } from "styled-components";

const Homepremium = styled.div`
  width: 100%;
  height: 100%;
`;
const Headers = styled.div`
text-align: center;
  justify-content: center;
  padding: 12px;
  background: #6366;
`;
const H1 = styled.h1`
  color: #f8fafc;
  font-weight: bold;
  font-style: italic;
  font-family: Arial, sans-serif;
`;

function Home() {
  return (
    <main>
      <Homepremium>
        <Headers>
          <button onClick={"/"}>
            <H1> Bienvenue chez Vototo</H1>
          </button>
        </Headers>
      </Homepremium>
    </main>
  );
}
export default Home;
