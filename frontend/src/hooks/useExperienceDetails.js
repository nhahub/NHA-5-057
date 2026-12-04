import { useState, useEffect, useCallback, useRef } from "react";
import {
  useLocation as useRouterLocation,
  useNavigate,
} from "react-router-dom";
import api, { tripsApi } from "../services/api";
import { savedManager } from "../services/savedManager";
import { tripManager } from "../services/tripManager";
import { tripsStorage } from "../services/tripsStorage";
import { formatExperienceDuration } from "../utils/experienceDuration";
import { getGoogleMapsUrl } from "../utils/experienceDetailsHelpers";
import { getSelectedServicesTotalByStop } from "../utils/experiencePricing";

// Encapsulates data fetching, saved/trip state, modal controls, and derived view models
// for the ExperienceDetails page.
export default function useExperienceDetails(id) {
  const navigate = useNavigate();
  const routeLocation = useRouterLocation();
  const routeHistoryState = useRef(
    typeof window === "undefined" ? null : window.history.state,
  );
  useEffect(() => {
    routeHistoryState.current = window.history.state;
  }, [routeLocation.key]);

  const [experience, setExperience] = useState(null);
  const [relatedExperiences, setRelatedExperiences] = useState([]);
  const [experienceMemories, setExperienceMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(() =>
    savedManager.isExperienceSaved(id),
  );
  const [isAdded, setIsAdded] = useState(() =>
    tripManager.isExperienceInTrip(id),
  );
  const [selectedServicesByStop, setSelectedServicesByStop] = useState(() =>
    tripsStorage.getDraftServiceSelections(id),
  );
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [pendingLeavePrompt, setPendingLeavePrompt] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "" });
  const [, setSelectedPhoto] = useState(null);
  const [milestoneViewMode, setMilestoneViewMode] = useState("map");

  const triggerToast = useCallback((msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: "" }), 3200);
  }, []);

  const handleToggleSave = useCallback(() => {
    if (!experience) return;
    const res = savedManager.toggleSaveExperience(experience);
    setIsSaved(res.saved);
    triggerToast(
      res.saved
        ? "Preserved in your Saved Sanctuaries!"
        : "Removed from Saved collection",
    );
  }, [experience, triggerToast]);

  const handlePlanCreated = useCallback(
    async (newTrip) => {
      const experienceId = String(experience?._id || experience?.id || id);
      const targetId = newTrip?.id || newTrip?._id;
      const draftSelections =
        tripsStorage.getDraftServiceSelections(experienceId);
      const hasSelectedServices = Object.values(draftSelections).some(
        (services) => Array.isArray(services) && services.length,
      );

      if (targetId && hasSelectedServices) {
        let savedTrip;
        Object.entries(draftSelections).forEach(([stopId, services]) => {
          if (Array.isArray(services) && services.length) {
            savedTrip =
              tripsStorage.saveSelectedServicesForStop(
                targetId,
                experienceId,
                stopId,
                services,
              ) || savedTrip;
          }
        });

        const isServerTrip =
          Boolean(localStorage.getItem("token")) &&
          /^[a-f\d]{24}$/i.test(String(targetId));
        if (isServerTrip && savedTrip?.selectedServicesByStop) {
          try {
            await tripsApi.updateTrip(targetId, {
              selectedServicesByStop: savedTrip.selectedServicesByStop,
            });
          } catch (error) {
            triggerToast(
              `Services are saved on this device, but account sync failed: ${error.message}`,
            );
          }
        }
        tripsStorage.clearDraftServiceSelections(experienceId);
      }

      tripManager.markExperienceInTrip(experienceId);
      setIsAdded(true);
      if (!hasSelectedServices)
        triggerToast("Trip saved. Opening your itinerary...");
      if (targetId) {
        setTimeout(() => navigate(`/trips/${targetId}/progress`), 900);
      }
    },
    [experience, id, navigate, triggerToast],
  );

  // Service selections are temporary drafts. Warn before leaving this experience,
  // then discard them so the page price returns to its base value next time.
  useEffect(() => {
    const experienceId = String(experience?._id || experience?.id || id || "");
    if (!experienceId) return undefined;

    const hasPendingServices = () =>
      Object.values(tripsStorage.getDraftServiceSelections(experienceId)).some(
        (services) => Array.isArray(services) && services.length > 0,
      );
    const warning =
      "If you leave, your temporary services will be removed and the price will revert to the base trial. Leave page?";
    const discardPendingServices = () => {
      tripsStorage.clearDraftServiceSelections(experienceId);
      setSelectedServicesByStop({});
    };

    const handleBeforeUnload = (event) => {
      if (!hasPendingServices()) return;
      event.preventDefault();
      event.returnValue = warning;
    };

    const handlePageHide = () => {
      if (hasPendingServices()) discardPendingServices();
    };

    const handleDocumentClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        !hasPendingServices()
      )
        return;

      const destination = new URL(anchor.href, window.location.href);
      const currentUrl = new URL(window.location.href);
      if (
        destination.origin === currentUrl.origin &&
        destination.pathname === currentUrl.pathname
      )
        return;

      event.preventDefault();
      event.stopImmediatePropagation();
      setPendingLeavePrompt({
        message: warning,
        onConfirm: () => {
          discardPendingServices();
          setPendingLeavePrompt(null);
          if (destination.origin === currentUrl.origin) {
            navigate(
              `${destination.pathname}${destination.search}${destination.hash}`,
            );
          } else {
            window.location.assign(destination.href);
          }
        },
      });
    };

    const handlePopState = (event) => {
      if (!hasPendingServices()) return;
      const destination = new URL(window.location.href);
      if (destination.pathname === routeLocation.pathname) return;
      event.stopImmediatePropagation();
      const currentPath = `${routeLocation.pathname}${routeLocation.search}${routeLocation.hash}`;
      window.history.pushState(routeHistoryState.current, "", currentPath);
      setPendingLeavePrompt({
        message: warning,
        onConfirm: () => {
          discardPendingServices();
          setPendingLeavePrompt(null);
          navigate(
            `${destination.pathname}${destination.search}${destination.hash}`,
          );
        },
      });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("popstate", handlePopState, true);
    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("popstate", handlePopState, true);
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [
    experience,
    id,
    navigate,
    routeLocation.hash,
    routeLocation.pathname,
    routeLocation.search,
  ]);

  // Sync trip state across tabs/components
  useEffect(() => {
    const handleTripChanged = (e) => {
      const expId = e?.detail?.expId;
      const targetId = experience?._id || experience?.id || id;
      if (!expId || String(expId) === String(targetId)) {
        setIsAdded(tripManager.isExperienceInTrip(targetId));
      }
    };
    window.addEventListener("echo:trip-changed", handleTripChanged);
    return () =>
      window.removeEventListener("echo:trip-changed", handleTripChanged);
  }, [id, experience]);

  // Fetch main experience record
  useEffect(() => {
    let isMounted = true;
    setSelectedServicesByStop(tripsStorage.getDraftServiceSelections(id));
    const fetchExperience = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/experiences/${id}`);
        const item =
          res?.data?.experience ||
          res?.experience ||
          res?.data?.data?.experience ||
          res?.data ||
          null;
        const resolved = item?.experience || item;
        if (isMounted) {
          setExperience(resolved);
          if (resolved) {
            const expId = resolved._id || resolved.id || id;
            setIsSaved(savedManager.isExperienceSaved(expId));
            setIsAdded(tripManager.isExperienceInTrip(expId));
          }
        }
      } catch {
        if (isMounted) setExperience(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchExperience();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Fetch related experiences & traveler memories
  useEffect(() => {
    let isMounted = true;
    const fetchRelatedAndMemories = async () => {
      try {
        const [expRes, memRes] = await Promise.all([
          api.get("/experiences").catch(() => ({ data: { experiences: [] } })),
          api
            .get("/memories", { params: { experience: id, page: 1, limit: 6 } })
            .catch(() => ({ data: { memories: [] } })),
        ]);
        if (!isMounted) return;

        const expList =
          expRes?.data?.experiences ||
          expRes?.experiences ||
          expRes?.data ||
          [];
        if (Array.isArray(expList)) {
          setRelatedExperiences(
            expList
              .filter((exp) => String(exp._id || exp.id) !== String(id))
              .slice(0, 3),
          );
        }

        const memList =
          memRes?.data?.memories || memRes?.memories || memRes?.data || [];
        setExperienceMemories(Array.isArray(memList) ? memList : []);
      } catch {
        if (isMounted) {
          setRelatedExperiences([]);
          setExperienceMemories([]);
        }
      }
    };
    if (id) fetchRelatedAndMemories();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (!experience) {
    return { experience: null, loading };
  }

  const title = experience.name || experience.title || "Untitled Experience";
  const matchPercentage =
    experience.matchPercentage !== undefined &&
    experience.matchPercentage !== null &&
    Number.isFinite(Number(experience.matchPercentage))
      ? Number(experience.matchPercentage)
      : null;
  const location = experience.location || "Egypt";
  const duration = formatExperienceDuration(experience, {
    fallback: "Flexible",
  });
  const basePrice = Number(experience.price) || 0;
  const additionalServicesPrice = getSelectedServicesTotalByStop(
    selectedServicesByStop,
  );
  const price = basePrice;
  const totalPrice = basePrice + additionalServicesPrice;
  const heroImage =
    experience.images?.[0] ||
    experience.heroImage ||
    experience.image ||
    "/hero-pyramids.jpg";
  const moodTags = Array.isArray(experience.moods) ? experience.moods : [];
  const matchDna = Array.isArray(experience.matchDna)
    ? experience.matchDna
    : [];

  const rawNarrative =
    experience.description || experience.editorialNarrative || "";
  const editorialNarrative =
    typeof rawNarrative === "string"
      ? {
          chapter: "EXPERIENCE DETAILS",
          headline: title,
          text1: rawNarrative,
          text2: "",
          quote: "",
          quoteAuthor: "",
        }
      : {
          chapter: rawNarrative?.chapter || "EXPERIENCE DETAILS",
          headline: rawNarrative?.headline || title,
          text1: rawNarrative?.text1 || rawNarrative?.description || "",
          text2: rawNarrative?.text2 || "",
          quote: rawNarrative?.quote,
          quoteAuthor: rawNarrative?.quoteAuthor || "Echo Egypt Archive",
        };

  const mapUrlFor = (item) => getGoogleMapsUrl(item, location);

  const activeStops = (Array.isArray(experience.stops) ? experience.stops : [])
    .filter((stop) => stop && stop.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const milestones = activeStops.map((stop, index) => ({
    id: stop._id || index + 1,
    number: index + 1,
    title: stop.name,
    time: stop.time || "",
    desc: stop.description || "",
    lat: Number(stop.coordinates?.lat),
    lng: Number(stop.coordinates?.lng),
    mapUrl: mapUrlFor({
      mapUrl: stop.mapUrl,
      lat: stop.coordinates?.lat,
      lng: stop.coordinates?.lng,
      name: stop.name,
      address: stop.shortName,
    }),
    address: stop.shortName || "",
    allowCustomRequest: Boolean(stop.allowCustomRequest),
    services: Array.isArray(stop.services)
      ? stop.services.filter((s) => s && s.isActive !== false)
      : [],
    images: Array.isArray(stop.images) ? stop.images : [],
  }));

  const itineraryStops = milestones.map((stop) => ({
    id: stop.id,
    name: stop.title,
    description: stop.desc,
    allowCustomRequest: stop.allowCustomRequest,
    services: stop.services,
    address: stop.address,
    image: stop.images[0]?.url || stop.images[0] || "",
    images: stop.images.map((img) => img?.url || img).filter(Boolean),
    mapUrl: stop.mapUrl,
    label: `Stop #${stop.number}`,
  }));

  const hasExperienceCoordinates =
    Number.isFinite(Number(experience.coordinates?.lat)) &&
    Number.isFinite(Number(experience.coordinates?.lng));
  const firstStopWithCoordinates = milestones.find(
    (stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng),
  );
  const hasMapCoordinates =
    hasExperienceCoordinates || Boolean(firstStopWithCoordinates);
  const coordsLat = hasExperienceCoordinates
    ? Number(experience.coordinates.lat)
    : (firstStopWithCoordinates?.lat ?? 26.8);
  const coordsLng = hasExperienceCoordinates
    ? Number(experience.coordinates.lng)
    : (firstStopWithCoordinates?.lng ?? 30.8);
  const experienceMapUrl = mapUrlFor({
    mapUrl: experience.mapUrl,
    lat: experience.coordinates?.lat,
    lng: experience.coordinates?.lng,
    name: title,
    address: location,
  });

  const tripItineraryStops = milestones.map((stop) => ({
    id: stop.id,
    kind: "stop",
    name: stop.title,
    address: stop.address || "",
    description: stop.desc || "",
    photos: stop.images.map((image) => image.url || image).filter(Boolean),
    coordinates:
      Number.isFinite(stop.lat) && Number.isFinite(stop.lng)
        ? { lat: stop.lat, lng: stop.lng }
        : null,
    services: stop.services,
    experienceId: experience._id || experience.id,
  }));

  const handleSaveSelection = ({ stopId, services }) => {
    const experienceId = experience?._id || experience?.id || id;
    if (!experienceId || !stopId || !Array.isArray(services)) return false;

    const saved = tripsStorage.saveDraftServiceSelection(
      experienceId,
      stopId,
      services,
    );
    if (!saved) return false;

    setSelectedServicesByStop((current) => {
      const next = { ...current };
      if (services.length) next[String(stopId)] = services;
      else delete next[String(stopId)];
      return next;
    });

    if (services.length)
      triggerToast(
        "Selected services are saved with this experience. Choose “I Want This Experience” to add them to your trip.",
      );
    else triggerToast("Service selection cleared.");
    return true;
  };

  const memories =
    experienceMemories.length > 0
      ? experienceMemories
      : Array.isArray(experience.memories)
        ? experience.memories
        : [];

  return {
    experience,
    loading,
    relatedExperiences,
    memories,
    title,
    matchPercentage,
    location,
    duration,
    price,
    totalPrice,
    additionalServicesPrice,
    heroImage,
    moodTags,
    matchDna,
    editorialNarrative,
    milestones,
    activeStopsCount: activeStops.length,
    itineraryStops,
    hasMapCoordinates,
    coordsLat,
    coordsLng,
    experienceMapUrl,
    tripItineraryStops,
    isSaved,
    isAdded,
    setIsAdded,
    isReportModalOpen,
    setIsReportModalOpen,
    isPreferencesModalOpen,
    setIsPreferencesModalOpen,
    isBookingModalOpen,
    setIsBookingModalOpen,
    toast,
    triggerToast,
    setSelectedPhoto,
    milestoneViewMode,
    setMilestoneViewMode,
    handleToggleSave,
    handlePlanCreated,
    selectedServicesByStop,
    handleSaveSelection,
    pendingLeavePrompt,
    cancelLeavePrompt: () => setPendingLeavePrompt(null),
  };
}
