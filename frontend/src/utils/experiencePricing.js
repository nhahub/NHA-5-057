export function getSelectedServiceTotal(service = {}) {
  const selectedOptions = Array.isArray(service.selectedOptions) ? service.selectedOptions : [];
  const unitPrice = selectedOptions.length
    ? selectedOptions.reduce((sum, option) => sum + (Number(option.price) || 0), 0)
    : Number(service.price) || 0;
  const quantity = service.pricingType === 'per_group'
    ? 1
    : Math.min(99, Math.max(1, Number.parseInt(service.quantity, 10) || 1));

  return unitPrice * quantity;
}

export function getSelectedServicesTotalByStop(selectedServicesByStop = {}) {
  return Object.values(selectedServicesByStop)
    .flatMap((services) => Array.isArray(services) ? services : [])
    .reduce((total, service) => total + getSelectedServiceTotal(service), 0);
}
