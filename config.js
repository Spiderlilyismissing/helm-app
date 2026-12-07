// Optional end-to-end encrypted cloud backup (Firebase).
// These two values are public by design: they only identify the project. Security comes from
// firestore.rules and from the encryption in the app. Leave them empty to keep Helm fully offline.
window.HELM_CONFIG = {
  apiKey: '',
  projectId: ''
};
