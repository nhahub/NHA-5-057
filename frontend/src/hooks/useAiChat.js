import { useState, useRef, useEffect } from 'react';
import { aiApi } from '../services/api';

// Custom hook managing AI chat state, modes, and multimodal interactions
export default function useAiChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState('curate');
  const modeBeforeImageRef = useRef('curate');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (activeMode !== 'visual') {
      modeBeforeImageRef.current = activeMode;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setActiveMode('visual');
  };

  // Remove selected image
  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setActiveMode((prev) => (prev === 'visual' ? modeBeforeImageRef.current || 'curate' : prev));
  };

  // Send message to curator
  const handleSend = async (customPrompt) => {
    const textToSend = typeof customPrompt === 'string' ? customPrompt : input;
    if (!textToSend.trim() && !imageFile) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      image: imagePreview,
      mode: activeMode,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    const currentImg = imageFile;
    removeImage();
    setLoading(true);

    try {
      let botResponse = '';
      let matched = [];

      // Route 1: Multimodal Visual Explorer (only when an image is attached)
      if (currentImg) {
        const formData = new FormData();
        if (currentImg) formData.append('image', currentImg);
        if (textToSend) formData.append('prompt', textToSend);

        const res = await aiApi.exploreVisual(formData);
        botResponse = res?.data?.plan || res?.data?.reply || res?.plan || res?.reply || '';
        matched = res?.data?.matchedExperiences || res?.matchedExperiences || [];

        // Fallback for structured visual response
        if (!botResponse && res?.data?.analysis) {
          const a = res.data.analysis;
          botResponse = `### ${a.identifiedSubject || 'Egyptian Landmark'}\n\n${a.historicalNarrative || ''}\n\n> ${a.slowTravelPerspective || ''}`;
        }
      } 
      // Route 2: Story Crafter
      else if (activeMode === 'story') {
        const res = await aiApi.craftStory({ notes: textToSend });
        const storyData = res?.data || res;
        if (storyData?.title && storyData?.story) {
          botResponse = `# ${storyData.title}\n\n*${storyData.subtitle || ''}*\n\n${storyData.story}\n\n> "${storyData.slowTravelQuote || ''}"\n\n---\n**Mood Atmosphere:** ${Array.isArray(storyData.moodTags) ? storyData.moodTags.join(' • ') : 'Slow Travel'}`;
        } else {
          botResponse = storyData?.story || storyData?.plan || 'Thank you for sharing your memories.';
        }
      } 
      // Route 3: Expedition Curator (Default)
      else {
        const res = await aiApi.curateTrip({ prompt: textToSend });
        botResponse = res?.data?.plan || res?.plan || res?.data?.data?.plan || 'Thank you for your inquiry.';
        matched = res?.data?.matchedExperiences || res?.matchedExperiences || [];
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: botResponse || 'Your journey inquiry has been received.',
          experiences: matched,
          mode: activeMode,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: err?.response?.data?.message || err?.message || 'Unable to connect to curator. Please try again.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    imageFile,
    imagePreview,
    loading,
    activeMode,
    setActiveMode,
    messagesEndRef,
    fileInputRef,
    handleImageSelect,
    removeImage,
    handleSend,
  };
}
