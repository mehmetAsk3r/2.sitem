import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { DarkTheme } from "../components/Themes";
import Card from "./Card";

const renderCard = (data) =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={DarkTheme}>
        <ul><Card data={data} /></ul>
      </ThemeProvider>
    </MemoryRouter>
  );

const base = { id: 1, name: "Demo", description: "d", tags: ["react"], demo: "https://demo.example" };

test("GitHub butonu projenin deposuna yeni sekmede gider", () => {
  renderCard({ ...base, github: "https://github.com/mehmetAsk3r/ilk-web-sitem" });
  const link = screen.getByRole("link", { name: /github/i });
  expect(link).toHaveAttribute("href", "https://github.com/mehmetAsk3r/ilk-web-sitem");
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  expect(screen.getByRole("link", { name: /visit/i })).toBeInTheDocument();
});

test("GitHub adresi yoksa buton görünmez", () => {
  renderCard({ ...base, github: "" });
  expect(screen.queryByRole("link", { name: /github/i })).toBeNull();
});
