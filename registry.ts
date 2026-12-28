export const brand = { name: "Shift", accent: "#ff592d" };
export const categories =
  "Fashion|Creative agencies|Architecture|Automotive|Technology|Photography|Luxury brands|Portfolios|SaaS|Restaurants|E-commerce|Product launches|Personal brands|Music and entertainment|Experimental websites".split(
    "|",
  );
export type Item = {
  name: string;
  id: string;
  art: number;
  spatial: boolean;
  category: string;
  price: number;
  feature: string;
  description: string;
  url?: string;
};
export const catalog: Item[] =
  `Veyra|0|0|129|Seasonal lookbook|A monochrome runway journal built around the cut and movement of fabric.
Forma|1|1|149|Interactive project reel|A kinetic studio portfolio that pairs liquid glass with oversized typography.
Arche|2|2|0|Building index|A sunlit archive for residential practices working with raw materials.
Strada|3|3|179|Performance selector|A nocturnal showroom for track-built machines.
Hush|4|4|0|Listening modes|A pastel launch page for personal audio with a tactile mode switcher.
North|5|5|0|Field notes|An alpine photo essay moving from the foothills to the summit.
Sillage|7|6|89|Scent finder|A blush-toned fragrance atelier organized by olfactory family.
Mono|0|7|0|Contact sheets|A casting book for independent art directors.
Flux|1|8|69|Usage calculator|A fluid identity for creative infrastructure teams.
Umami|8|9|119|Tasting menu|An intimate introduction to a seasonal chef’s table.
Object|6|10|0|Finish swatches|A playful furniture storefront for collectible seating.
Phase|4|11|79|Drop timer|A countdown experience for limited edition electronics.
Elin|0|12|0|Press archive|An editorial biography for a working stylist.
Rift|1|13|99|Tour calendar|An electric tour poster for a touring live act.
Slope|5|14|0|Depth collage|A spatial study of altitude and scale.
Corte|2|6|149|Villa journal|A quiet retreat told through courtyards and shadows.
Gridline|3|7|0|Shoot credits|A precision folio for motorsport photographers.
Moss|6|1|99|Process timeline|A bold showcase for a furniture design collective.
Petal|7|10|0|Gift builder|A soft-focus boutique for botanical oils.
Basalt|5|4|89|Terrain viewer|A panoramic introduction to satellite mapping.
Salt|8|5|0|Recipe stories|A darkroom for culinary still life.
Vault|2|8|69|Plan comparison|A structured workspace for property management software.
Signal|4|13|0|Episode list|A listening room for long-form interviews.
Linea|6|11|119|Assembly sequence|A vivid campaign for modular home objects.`
    .split("\n")
    .map((line) => {
      const [name, a, c, p, feature, description] = line.split("|");
      const id = name.toLowerCase();
      return {
        id,
        name,
        art: +a,
        spatial: [
          "hush",
          "phase",
          "sillage",
          "petal",
          "flux",
          "basalt",
          "object",
          "linea",
          "signal",
          "vault",
        ].includes(id),
        category: categories[+c],
        price: +p,
        feature,
        description,
        url: "/demo/" + id + ".html",
      };
    });
