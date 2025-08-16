function convertUnit(quantity, fromUnit, toUnit) {
  const map = {
    kg: { g: 1000 },
    g: { kg: 1 / 1000 },
    L: { mL: 1000 },
    mL: { L: 1 / 1000 },
  };

  if (fromUnit === toUnit) return quantity;

  if (map[fromUnit] && map[fromUnit][toUnit]) {
    return quantity * map[fromUnit][toUnit];
  }

  throw new Error(`Conversion from ${fromUnit} to ${toUnit} not supported`);
}

module.exports = { convertUnit };
