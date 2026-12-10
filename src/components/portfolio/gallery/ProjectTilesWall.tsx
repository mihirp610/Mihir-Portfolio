import type { CSSProperties } from "react";

export type ProjectTileItem = {
  n: string;
  name: string;
  loc: string;
  value: string;
  scope: string;
  tags: string[];
  image: string;
};

type ProjectTilesWallProps = {
  items: ProjectTileItem[];
};

export function ProjectTilesWall({ items }: ProjectTilesWallProps) {
  const columns = Array.from({ length: 7 }, (_, columnIndex) => {
    const offset = columnIndex % items.length;
    const order = [...items.slice(offset), ...items.slice(0, offset)];
    return [...order, ...order];
  });

  return (
    <div className="project-wall__art" aria-hidden="true">
      <div className="project-wall__plane">
        {columns.map((column, columnIndex) => (
          <div
            className="project-wall__column"
            data-direction={columnIndex % 2 === 0 ? "forward" : "reverse"}
            key={columnIndex}
            style={
              {
                "--column-duration": `${34 + (columnIndex % 3) * 5}s`,
                "--column-delay": `${-columnIndex * 3}s`,
              } as CSSProperties
            }
          >
            {column.map((item, tileIndex) => (
              <figure className="project-wall__tile" key={`${item.n}-${tileIndex}`}>
                <img src={item.image} alt="" loading="lazy" decoding="async" />
                <figcaption>
                  <span>{item.n} / 03</span>
                  <strong>{item.name}</strong>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
