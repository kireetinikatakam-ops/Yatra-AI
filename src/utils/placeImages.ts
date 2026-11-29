export function getPlaceImageUrl(
  placeName: string,
  cityName?: string,
  preferredUrl?: string,
  coordinates?: [number, number]
): string {
  const params = new URLSearchParams();
  if (placeName) params.set('place', placeName);
  if (cityName) params.set('city', cityName);
  if (preferredUrl && !preferredUrl.includes('images.unsplash.com')) {
    params.set('url', preferredUrl);
  }
  if (coordinates && coordinates.length === 2) {
    params.set('lat', String(coordinates[0]));
    params.set('lng', String(coordinates[1]));
  }
  return `/api/place-image?${params.toString()}`;
}
