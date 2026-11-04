export function generateReactComponent(section: any): string {
  const name = section.name || section.id || 'CustomSection';
  const pascalName = name.charAt(0).toUpperCase() + name.slice(1);
  return `export default function ${pascalName}() {
  return (
    <section className="py-8 px-4">
      <h2 className="text-xl font-bold">${section.title || pascalName}</h2>
    </section>
  );
}
`;
}

