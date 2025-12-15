import express from 'express';
import fs from "fs";

const app = express();
const PORT = 3000;

app.use(express.json());

function ucitajZaposlenike() {
  return JSON.parse(fs.readFileSync("zaposlenici.json", "utf-8"));
}

function spremiZaposlenike(zaposlenici) {
  fs.writeFileSync("zaposlenici.json", JSON.stringify(zaposlenici, null, 2));
}

// svi zaposlenici 
app.get("/zaposlenici", (req, res) => {
  let zaposlenici = ucitajZaposlenike();

  if (!zaposlenici.length) {
    return res.status(404).json({ poruka: "Nema zaposlenika." });
  }

  const { pozicija, godine_staža_min, godine_staža_max, sortiraj_po_godinama } = req.query;
  if (pozicija) {
    zaposlenici = zaposlenici.filter(z => z.pozicija === pozicija);
  }
  if (godine_staža_min) {
    zaposlenici = zaposlenici.filter(z => z.godine_staža >= Number(godine_staža_min));
  }
  if (godine_staža_max) {
    zaposlenici = zaposlenici.filter(z => z.godine_staža <= Number(godine_staža_max));
  }
  if (sortiraj_po_godinama === "asc") {
    zaposlenici.sort((a, b) => a.godine_staža - b.godine_staža);
  }
  if (sortiraj_po_godinama === "desc") {
    zaposlenici.sort((a, b) => b.godine_staža - a.godine_staža);
  }
  if (!zaposlenici.length) {
    return res.status(404).json({ poruka: "Nema zaposlenika za zadane uvjete." });
  }
  res.json(zaposlenici);
});

//po id
app.get("/zaposlenici/:id", (req, res) => {
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ poruka: "ID mora biti broj." });
  }

  const zaposlenik = ucitajZaposlenike().find(z => z.id === id);

  if (!zaposlenik) {
    return res.status(404).json({ poruka: "Zaposlenik nije pronađen." });
  }

  res.json(zaposlenik);
});

//novi zaposlenik
app.post("/zaposlenici", (req, res) => {
  const { ime, prezime, godine_staža, pozicija } = req.body;

  if (!ime || !prezime || godine_staža === undefined || !pozicija) {
    return res.status(400).json({ poruka: "Svi podaci su obavezni." });
  }

  if (
    typeof ime !== "string" ||
    typeof prezime !== "string" ||
    typeof pozicija !== "string" ||
    typeof godine_staža !== "number"
  ) {
    return res.status(400).json({ poruka: "Neispravan tip podataka." });
  }

  const zaposlenici = ucitajZaposlenike();

  const noviZaposlenik = {
    id: zaposlenici.length ? zaposlenici[zaposlenici.length - 1].id + 1 : 1,
    ime,
    prezime,
    godine_staža,
    pozicija
  };

  zaposlenici.push(noviZaposlenik);
  spremiZaposlenike(zaposlenici);

  res.status(201).json(noviZaposlenik);
});

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});

