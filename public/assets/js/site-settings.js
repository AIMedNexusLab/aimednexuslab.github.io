let settingsRequest;

export function loadSiteSettings() {
  if (!settingsRequest) {
    settingsRequest = fetch("data/site/data.json").then(response => {
      if (!response.ok) throw new Error(`Could not load site settings (${response.status})`);
      return response.json();
    });
  }
  return settingsRequest;
}
