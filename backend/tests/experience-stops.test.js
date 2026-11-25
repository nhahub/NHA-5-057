const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const {
  EGYPT_BOUNDS,
  isWithinEgypt,
  parseJsonField,
  normalizeCoordinates,
  getMapLabelDisplay,
  buildGoogleMapsUrl,
  normalizeServiceRules,
  mergeOptions,
  mergeServices,
  mergeStops,
  toPublicExperience,
} = require("../src/utils/experience-stops");

const Experience = require("../src/models/experience.model");

describe("Egypt Coordinates and Bounds", () => {
  test("accepts valid coordinates within Egypt bounding box", () => {
    assert.equal(isWithinEgypt(30.0444, 31.2357), true); // Cairo
    assert.equal(isWithinEgypt(25.6872, 32.6396), true); // Luxor
    assert.equal(isWithinEgypt(EGYPT_BOUNDS.latMin, EGYPT_BOUNDS.lngMin), true);
    assert.equal(isWithinEgypt(EGYPT_BOUNDS.latMax, EGYPT_BOUNDS.lngMax), true);
  });

  test("rejects coordinates outside Egypt bounds", () => {
    assert.equal(isWithinEgypt(21.9, 31.0), false); // South of Egypt
    assert.equal(isWithinEgypt(31.8, 31.0), false); // North of Egypt
    assert.equal(isWithinEgypt(28.0, 24.6), false); // West of Egypt
    assert.equal(isWithinEgypt(28.0, 37.0), false); // East of Egypt
    assert.equal(isWithinEgypt("30.0", "31.0"), false); // Non-number input
    assert.equal(isWithinEgypt(NaN, 31.0), false);
  });

  test("normalizeCoordinates parses numeric strings and valid objects", () => {
    const result = normalizeCoordinates({ lat: "30.0444", lng: "31.2357" });
    assert.deepEqual(result, { lat: 30.0444, lng: 31.2357 });
  });

  test("normalizeCoordinates returns null or undefined appropriately", () => {
    assert.equal(normalizeCoordinates(undefined), undefined);
    assert.equal(normalizeCoordinates(null), null);
    assert.equal(normalizeCoordinates(""), null);
  });

  test("normalizeCoordinates throws 400 on out-of-bounds or invalid format", () => {
    assert.throws(
      () => normalizeCoordinates({ lat: 40.7128, lng: -74.006 }),
      (err) => err.statusCode === 400 && err.message.includes("fall outside Egypt bounds")
    );
    assert.throws(
      () => normalizeCoordinates("invalid"),
      (err) => err.statusCode === 400
    );
    assert.throws(
      () => normalizeCoordinates({ lat: "abc", lng: 31.0 }),
      (err) => err.statusCode === 400
    );
  });
});

describe("JSON Field Parsing", () => {
  test("parses valid JSON string", () => {
    const parsed = parseJsonField('{"lat": 30.0, "lng": 31.0}', "coordinates");
    assert.deepEqual(parsed, { lat: 30.0, lng: 31.0 });
  });

  test("passes through object or array untouched", () => {
    const obj = { lat: 30.0, lng: 31.0 };
    assert.equal(parseJsonField(obj), obj);
  });

  test("handles empty string, null string, and undefined", () => {
    assert.equal(parseJsonField("", "coords"), null);
    assert.equal(parseJsonField("null", "coords"), null);
    assert.equal(parseJsonField("   ", "coords"), null);
    assert.equal(parseJsonField(undefined, "coords"), undefined);
    assert.equal(parseJsonField(null, "coords"), null);
  });

  test("throws 400 on malformed JSON", () => {
    assert.throws(
      () => parseJsonField("{ invalid json }", "testField"),
      (err) => err.statusCode === 400 && err.message.includes("Invalid JSON format for testField")
    );
  });
});

describe("Map Label Display", () => {
  test("uses mapLabel when provided and non-empty", () => {
    assert.equal(getMapLabelDisplay("Siwa Desert Voyage", "Siwa Oasis"), "Siwa Oasis");
    assert.equal(getMapLabelDisplay("Giza Pyramids Tour", "  Pyramids  "), "Pyramids");
  });

  test("falls back to first two words of name when mapLabel is missing or empty", () => {
    assert.equal(getMapLabelDisplay("Siwa Oasis Eco-Lodge & Therapeutic", ""), "Siwa Oasis");
    assert.equal(getMapLabelDisplay("Mount Sinai Dawn Pilgrimage", null), "Mount Sinai");
    assert.equal(getMapLabelDisplay("Alexandria Day Trip", undefined), "Alexandria Day");
    assert.equal(getMapLabelDisplay("Luxor", undefined), "Luxor");
  });
});

describe("Google Maps URL Generator", () => {
  test("generates Google Maps URL with lat and lng", () => {
    assert.equal(buildGoogleMapsUrl(30.0444, 31.2357), "https://www.google.com/maps?q=30.0444,31.2357");
  });

  test("returns null for missing or invalid coordinates", () => {
    assert.equal(buildGoogleMapsUrl(null, 31.0), null);
    assert.equal(buildGoogleMapsUrl(30.0, undefined), null);
    assert.equal(buildGoogleMapsUrl("abc", 31.0), null);
  });
});

describe("Service Rules and Price Semantics", () => {
  test("preserves base price when service has no active options", () => {
    const srv = normalizeServiceRules({
      name: "Camel Ride",
      price: 250,
      options: [],
    });
    assert.equal(srv.price, 250);
  });

  test("zeros base price when active options exist", () => {
    const srv = normalizeServiceRules({
      name: "Guided Tour",
      price: 500,
      options: [
        { name: "Standard (English)", price: 400, isDefault: true, isActive: true },
        { name: "Premium (French)", price: 600, isDefault: false, isActive: true },
      ],
    });
    assert.equal(srv.price, 0);
  });

  test("throws 400 if multiple active options have isDefault: true", () => {
    assert.throws(
      () =>
        normalizeServiceRules({
          name: "Tour Guide",
          price: 100,
          options: [
            { name: "Option 1", price: 50, isDefault: true, isActive: true },
            { name: "Option 2", price: 80, isDefault: true, isActive: true },
          ],
        }),
      (err) => err.statusCode === 400 && err.message.includes("more than one default option")
    );
  });
});

describe("Stop and Service Merge Logic (mergeStops)", () => {
  const stopId1 = new mongoose.Types.ObjectId().toString();
  const stopId2 = new mongoose.Types.ObjectId().toString();
  const srvId1 = new mongoose.Types.ObjectId().toString();
  const optId1 = new mongoose.Types.ObjectId().toString();

  test("appends new stop without _id", () => {
    const existing = [];
    const incoming = [{ name: "Karnak Temple", order: 1 }];
    const merged = mergeStops(existing, incoming);
    assert.equal(merged.length, 1);
    assert.equal(merged[0].name, "Karnak Temple");
    assert.equal(merged[0].isActive, true);
  });

  test("updates existing stop matching _id", () => {
    const existing = [{ _id: stopId1, name: "Karnak Temple", order: 1, isActive: true }];
    const incoming = [{ _id: stopId1, name: "Karnak Temple Sanctuary", order: 2 }];
    const merged = mergeStops(existing, incoming);
    assert.equal(merged.length, 1);
    assert.equal(merged[0]._id, stopId1);
    assert.equal(merged[0].name, "Karnak Temple Sanctuary");
    assert.equal(merged[0].order, 2);
  });

  test("marks omitted existing stop as isActive: false (soft delete)", () => {
    const existing = [
      { _id: stopId1, name: "Stop 1", isActive: true },
      { _id: stopId2, name: "Stop 2", isActive: true },
    ];
    // Only Stop 1 sent in incoming
    const incoming = [{ _id: stopId1, name: "Stop 1 Updated" }];
    const merged = mergeStops(existing, incoming);
    assert.equal(merged.length, 2);

    const s1 = merged.find((s) => String(s._id) === stopId1);
    const s2 = merged.find((s) => String(s._id) === stopId2);

    assert.equal(s1.name, "Stop 1 Updated");
    assert.equal(s1.isActive, true);
    assert.equal(s2.isActive, false);
  });

  test("reactivates a previously inactive stop when sent", () => {
    const existing = [{ _id: stopId1, name: "Stop 1", isActive: false }];
    const incoming = [{ _id: stopId1, name: "Stop 1", isActive: true }];
    const merged = mergeStops(existing, incoming);
    assert.equal(merged[0].isActive, true);
  });

  test("throws 400 when unrecognized stop _id is passed", () => {
    const alienId = new mongoose.Types.ObjectId().toString();
    const existing = [{ _id: stopId1, name: "Stop 1" }];
    const incoming = [{ _id: alienId, name: "Alien Stop" }];
    assert.throws(
      () => mergeStops(existing, incoming),
      (err) => err.statusCode === 400 && err.message.includes(`Invalid stop _id: ${alienId}`)
    );
  });

  test("recursively merges nested services and options", () => {
    const existing = [
      {
        _id: stopId1,
        name: "Valley of the Kings",
        services: [
          {
            _id: srvId1,
            name: "Golf Cart Shuttle",
            price: 50,
            options: [{ _id: optId1, name: "Round Trip", price: 50, isActive: true }],
            isActive: true,
          },
        ],
      },
    ];

    const incoming = [
      {
        _id: stopId1,
        name: "Valley of the Kings",
        services: [
          {
            _id: srvId1,
            name: "Electric Shuttle",
            options: [
              { _id: optId1, name: "Round Trip Fast", price: 60 },
              { name: "One Way", price: 30 },
            ],
          },
        ],
      },
    ];

    const merged = mergeStops(existing, incoming);
    assert.equal(merged.length, 1);
    const srv = merged[0].services[0];
    assert.equal(srv.name, "Electric Shuttle");
    assert.equal(srv.options.length, 2);
    assert.equal(srv.options[0].name, "Round Trip Fast");
    assert.equal(srv.options[1].name, "One Way");
  });
});

describe("Public View Transformation (toPublicExperience)", () => {
  test("filters out inactive stops, services, and options, and sorts by order", () => {
    const rawExperience = {
      name: "Siwa Oasis Eco-Lodge & Therapeutic Springs",
      mapLabel: "Siwa Oasis",
      stops: [
        {
          order: 2,
          name: "Salt Lake Float",
          isActive: true,
          coordinates: { lat: 29.2032, lng: 25.5195 },
          services: [
            { order: 1, name: "Towels & Shower", isActive: true },
            { order: 0, name: "Mineral Scrub", isActive: false }, // inactive service
          ],
        },
        {
          order: 0,
          name: "Old Shali Fortress",
          isActive: true,
          coordinates: null,
          services: [],
        },
        {
          order: 1,
          name: "Secret Spring",
          isActive: false, // inactive stop
          services: [],
        },
      ],
    };

    const pub = toPublicExperience(rawExperience);

    assert.equal(pub.mapLabelDisplay, "Siwa Oasis");
    assert.equal(pub.stops.length, 2);
    // Verified sorted order: 0, then 2
    assert.equal(pub.stops[0].name, "Old Shali Fortress");
    assert.equal(pub.stops[0].googleMapsUrl, null);

    assert.equal(pub.stops[1].name, "Salt Lake Float");
    assert.equal(pub.stops[1].googleMapsUrl, "https://www.google.com/maps?q=29.2032,25.5195");
    assert.equal(pub.stops[1].services.length, 1);
    assert.equal(pub.stops[1].services[0].name, "Towels & Shower");
  });
});

describe("Mongoose Experience Model In-Memory Schema Validation", () => {
  const validBaseExperience = {
    name: "Classic Nile Felucca",
    description: "Sail the serene Nile at sunset.",
    images: ["https://example.com/felucca.jpg"],
    price: 350,
    duration: 3,
    location: "Aswan, Egypt",
    moods: ["Relaxation", "Heritage"],
    category: "Culture",
  };

  test("validates legacy experience with undefined coordinates and stops", async () => {
    const exp = new Experience(validBaseExperience);
    await exp.validate();
    assert.equal(exp.coordinates, undefined);
    assert.deepEqual(exp.stops, []);
    assert.equal(exp.mapLabelDisplay, "Classic Nile");
  });

  test("validates experience with valid coordinates and stops", async () => {
    const exp = new Experience({
      ...validBaseExperience,
      mapLabel: "Felucca Sunset",
      coordinates: { lat: 24.0889, lng: 32.8998 },
      stops: [
        {
          name: "Elephantine Island",
          order: 1,
          coordinates: { lat: 24.085, lng: 32.887 },
          services: [
            {
              name: "Nubian Tea Tasting",
              isIncluded: true,
              price: 0,
            },
          ],
        },
      ],
    });
    await exp.validate();
    assert.equal(exp.mapLabelDisplay, "Felucca Sunset");
    assert.equal(exp.stops[0].googleMapsUrl, "https://www.google.com/maps?q=24.085,32.887");
  });

  test("fails validation when coordinates are outside Egypt bounds", async () => {
    const exp = new Experience({
      ...validBaseExperience,
      coordinates: { lat: 45.0, lng: 10.0 }, // In Italy
    });
    await assert.rejects(
      async () => exp.validate(),
      (err) => !!(err.errors && err.errors["coordinates.lat"] && err.errors["coordinates.lng"])
    );
  });

  test("fails validation when stop name is missing or too short", async () => {
    const exp = new Experience({
      ...validBaseExperience,
      stops: [
        {
          name: "A", // too short (minlength: 2)
        },
      ],
    });
    await assert.rejects(
      async () => exp.validate(),
      (err) => !!(err.errors && err.errors["stops.0.name"])
    );
  });

  test("enforces max 20 stops limit", async () => {
    const stops = Array.from({ length: 21 }, (_, i) => ({
      name: `Stop ${i + 1}`,
    }));
    const exp = new Experience({
      ...validBaseExperience,
      stops,
    });
    await assert.rejects(
      async () => exp.validate(),
      (err) => !!(err.errors && err.errors["stops"] && /cannot have more than 20 stops/.test(err.errors["stops"].message))
    );
  });

  test("enforces max 15 services per stop limit", async () => {
    const services = Array.from({ length: 16 }, (_, i) => ({
      name: `Service ${i + 1}`,
    }));
    const exp = new Experience({
      ...validBaseExperience,
      stops: [{ name: "Stop 1", services }],
    });
    await assert.rejects(
      async () => exp.validate(),
      (err) => !!(err.errors && err.errors["stops.0.services"] && /cannot have more than 15 services/.test(err.errors["stops.0.services"].message))
    );
  });

  test("enforces max 10 options per service limit", async () => {
    const options = Array.from({ length: 11 }, (_, i) => ({
      name: `Option ${i + 1}`,
      price: 10,
    }));
    const exp = new Experience({
      ...validBaseExperience,
      stops: [
        {
          name: "Stop 1",
          services: [{ name: "Service 1", options }],
        },
      ],
    });
    await assert.rejects(
      async () => exp.validate(),
      (err) => !!(err.errors && err.errors["stops.0.services.0.options"] && /cannot have more than 10 options/.test(err.errors["stops.0.services.0.options"].message))
    );
  });

  test("serviceSchema.pre('validate') zeroes service price when active options exist", async () => {
    const exp = new Experience({
      ...validBaseExperience,
      stops: [
        {
          name: "Stop 1",
          services: [
            {
              name: "Guided Tour",
              price: 500, // should become 0
              options: [
                { name: "Group", price: 200, isDefault: true, isActive: true },
              ],
            },
          ],
        },
      ],
    });
    await exp.validate();
    assert.equal(exp.stops[0].services[0].price, 0);
  });
});
