import React from 'react';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { TOURISM_CITIES } from '../data/tourismCities';
import ProfileHero from '../components/profile/ProfileHero';
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import ProfileMemoryCreator from '../components/profile/ProfileMemoryCreator';
import ProfileOverviewTab from '../components/profile/ProfileOverviewTab';
import ProfileMemoriesTab from '../components/profile/ProfileMemoriesTab';
import ProfileExperiencesTab from '../components/profile/ProfileExperiencesTab';
import { useProfileData, PROFILE_TABS } from '../hooks/useProfileData';

export default function Profile() {
  const {
    navigate,
    profileUser,
    activeTab,
    setActiveTab,
    loading,
    error,
    selectedCity,
    cityDropdownOpen,
    setCityDropdownOpen,
    cityDropdownRef,
    weatherLoading,
    weatherData,
    handleSelectCity,
    memories,
    experiences,
    rawExperiencesList,
    tripsCount,
    savedExperiences,
    showCreateMemory,
    setShowCreateMemory,
    createMemoryRef,
    toggleCreateMemory,
    handleMemoryCreated,
    handleLogout,
    retryProfileData,
  } = useProfileData();

  return (
    <MainLayout>
      <ProfileHero
        selectedCity={selectedCity}
        tourismCities={TOURISM_CITIES}
        cityDropdownOpen={cityDropdownOpen}
        setCityDropdownOpen={setCityDropdownOpen}
        cityDropdownRef={cityDropdownRef}
        handleSelectCity={handleSelectCity}
        weatherLoading={weatherLoading}
        weatherData={weatherData}
        dossierNumber={profileUser.dossierNumber}
        coverImage={profileUser.coverImage}
      />

      <ProfileHeaderCard user={profileUser} handleLogout={handleLogout} />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E7E2D7]">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {PROFILE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id ? 'bg-[#006375] text-white shadow-xs' : 'text-[#3E484C] hover:text-[#1D1C15] hover:bg-[#F3EDE2]'
                }`}
              >
                {tab.id === 'memories' ? `Memories (${memories.length})` : tab.id === 'experiences' ? `Experiences Lived (${experiences.length})` : tab.id === 'saved' ? `Saved (${savedExperiences.length})` : tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleCreateMemory}
            className="self-start sm:self-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus size={15} />
            <span>{showCreateMemory ? 'Close Creator' : 'Share a Memory'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 w-full">
        {loading && (
          <div className="p-4 bg-[#F3EDE2] text-[#006375] rounded-xl flex items-center gap-2 text-xs font-medium">
            <RefreshCw size={14} className="animate-spin" />
            <span>Syncing living ledger...</span>
          </div>
        )}

        {error && (
          <div className="p-4 bg-amber-50 text-amber-800 rounded-xl flex items-center justify-between gap-4 text-xs border border-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
            {retryProfileData && (
              <button
                type="button"
                onClick={retryProfileData}
                className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <ProfileMemoryCreator
          createMemoryRef={createMemoryRef}
          showCreateMemory={showCreateMemory}
          setShowCreateMemory={setShowCreateMemory}
          rawExperiencesList={rawExperiencesList}
          user={profileUser}
          onMemoryCreated={handleMemoryCreated}
        />

        {activeTab === 'memories' ? (
          <ProfileMemoriesTab memories={memories} />
        ) : activeTab === 'experiences' ? (
          <ProfileExperiencesTab experiences={experiences} />
        ) : activeTab === 'saved' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E2D7]">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">Your Preserved Sanctuaries</h3>
                <p className="text-xs text-[#3E484C]">Bookmarked journeys stored in your personal explorer ledger.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/saved')}
                className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                View Full Saved Page →
              </button>
            </div>
            {savedExperiences.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedExperiences.map((exp) => (
                  <div key={exp._id || exp.id} className="bg-white rounded-2xl border border-[#EFE8DA] p-4 flex flex-col justify-between hover:shadow-md transition-all group">
                    <div className="h-40 overflow-hidden rounded-xl mb-3 bg-[#F5EFE6]">
                      <img src={exp.images?.[0] || exp.image} alt={exp.name || exp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#765400] uppercase">{exp.category}</span>
                      <h4 className="font-serif font-bold text-[#1D1C15] mt-1 group-hover:text-[#006375] transition-colors">{exp.name || exp.title}</h4>
                      <p className="text-xs text-[#626053] line-clamp-2 mt-1">{exp.description}</p>
                    </div>
                    <div className="pt-3 border-t border-[#EFE8DA] mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#006375]">{Number(exp.price).toLocaleString()} EGP</span>
                      <button onClick={() => navigate(`/experiences/${exp._id || exp.id}`)} className="text-xs font-semibold text-[#006375] hover:underline cursor-pointer">
                        Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-3xl border border-[#EFE8DA] space-y-3">
                <p className="text-xs text-[#767367]">No saved sanctuaries in your ledger yet.</p>
                <button onClick={() => navigate('/experiences')} className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl cursor-pointer">
                  Explore Sanctuaries
                </button>
              </div>
            )}
          </div>
        ) : (
          <ProfileOverviewTab user={profileUser} memories={memories} tripsCount={tripsCount} experiences={experiences} />
        )}
      </div>
    </MainLayout>
  );
}
