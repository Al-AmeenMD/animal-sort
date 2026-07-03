import AnimalSortingGame from "./AnimalSortingGame";
import { Analytics } from "@vercel/analytics/react";

function App() {
  return (
    <>
      <AnimalSortingGame />
      <Analytics />
    </>
  );
}

export default App;
