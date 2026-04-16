export function generateImages(
  folder: string,
  prefix: string,
  count: number,
  extension: string = "jpg"
): string[] {
  return Array.from(
    { length: count },
    (_, i) => `/images/${folder}/${prefix}-${i + 1}.${extension}`
  )
}
