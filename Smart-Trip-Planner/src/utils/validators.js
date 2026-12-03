export function activityError(values) {
  if (!values.title.trim()) return "Enter a title.";
  if (values.duration === "" || !Number.isInteger(Number(values.duration)) || Number(values.duration) <= 0) return "Enter a positive whole number of minutes.";
  if (values.cost === "" || !Number.isFinite(Number(values.cost)) || Number(values.cost) < 0) return "Enter a valid cost.";
  if (!values.tags.length) return "Choose at least one category.";
  if (!values.dayId) return "Choose a day.";
  return "";
}
