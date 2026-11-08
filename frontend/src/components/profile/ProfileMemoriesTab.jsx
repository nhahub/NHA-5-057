import React from 'react';
import { Camera } from 'lucide-react';
import MemoryCard from '../MemoryCard';

const ProfileMemoriesTab = ({ memories }) => {
  return (
    <section className="space-y-6">
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFE8DA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold tracking-[0.2em] text-[#006375] uppercase">
            LIVING ARCHIVES
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] mt-1">
            Voyager Chronicle Records ({memories.length})
          </h2>
          <p className="text-xs sm:text-sm text-[#446271] mt-1 max-w-xl">
            Personal analog plates, acoustic recollections, and unfiltered travel journals recorded during your residencies across Egypt.
          </p>
        </div>
      </div>

      {memories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {memories.map((memory) => (
            <MemoryCard key={memory.id} memory={memory} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#EFE8DA]">
          <Camera size={36} className="text-[#936C17] mx-auto mb-3" />
          <h3 className="text-base font-serif font-bold text-[#1D1C15]">No memories archived yet</h3>
          <p className="text-xs text-[#446271] mt-1 max-w-md mx-auto">
            Begin your chronicle by using the "Share a Memory" button above to publish photographs and impressions from your first Egyptian expedition.
          </p>
        </div>
      )}
    </section>
  );
};

export default ProfileMemoriesTab;

