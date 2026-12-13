import { portfolioCopy, type Client } from "@/data/portfolio";

export function ClientLinks({ clients }: { clients: Client[] }) {
  return (
    <div className="client-links">
      <span>{portfolioCopy.experience.clients}</span>
      {clients.map(({ name, instagram }) => (
        <a key={name} href={instagram} target="_blank" rel="noopener noreferrer">{name}</a>
      ))}
    </div>
  );
}
