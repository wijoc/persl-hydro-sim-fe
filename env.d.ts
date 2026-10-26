/// <reference types="vite/client" />

// shpjs ships without TypeScript types; it resolves to GeoJSON
declare module 'shpjs' {
  const shp: (input: ArrayBuffer) => Promise<object | object[]>
  export default shp
}
