import { AlertCircle, AlertTriangle, RefreshCw, Save } from 'lucide-react';
import { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import StopsManager from '../../components/admin/experience/StopsManager';
import ExperienceBasicStep from '../../components/admin/experience/ExperienceBasicStep';
import ExperienceMapStep from '../../components/admin/experience/ExperienceMapStep';
import GoogleMapsImportPanel from '../../components/admin/experience/GoogleMapsImportPanel';
import { EMPTY_EXPERIENCE, EXPERIENCE_FORM_STEPS, useExperienceForm } from '../../hooks/admin/useExperienceForm';
import { PageHeader } from './Dashboard';

// Admin page wrapper for creating a new experience.
export default function CreateExperience() {
  return <ExperienceForm mode="create" initialData={EMPTY_EXPERIENCE} />;
}

// Multi-step admin experience form shared between CreateExperience and EditExperience.
export function ExperienceForm({ mode = 'create', initialData = EMPTY_EXPERIENCE, experienceId, onReload }) {
  const f = useExperienceForm({ mode, initialData, experienceId });

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="CATALOG / EXPERIENCES"
        title={mode === 'edit' ? 'Edit experience' : 'Create an experience'}
        description="Changes are saved to the ECHO database."
        action={<AdminButton onClick={f.close}>Back to experiences</AdminButton>}
      />

      {f.optionsLoading && <AdminLoading label="Loading experience options…" />}
      {f.optionsError && <AdminError message={f.optionsError} />}

      {f.staleConflict && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Concurrent Edit Detected (409 Conflict)</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Another administrator modified this experience since you opened it. To protect data integrity, your changes were not applied.
              </p>
            </div>
          </div>
          {onReload && (
            <AdminButton variant="primary" onClick={onReload} className="h-9 text-xs">
              <RefreshCw className="size-3.5" />
              Reload latest experience
            </AdminButton>
          )}
        </div>
      )}

      {f.error && !f.staleConflict && <AdminError message={f.error} />}

      <form onSubmit={f.submit} noValidate className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-[#0f3a48]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-8 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">
              CATALOG / {mode === 'edit' ? 'EDIT' : 'NEW EXPERIENCE'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink dark:text-warm-cream sm:text-2xl">
              {mode === 'edit' ? 'Edit experience' : 'Create a new experience'}
            </h2>
            <p className="mt-1 text-sm text-muted">Work through the essentials first. Map details and itinerary are optional.</p>
          </div>
          <AdminButton type="button" onClick={f.close}>Close</AdminButton>
        </div>

        <nav aria-label="Experience form steps" className="grid gap-2 border-b border-line bg-surface/50 p-4 sm:grid-cols-3 sm:px-8 dark:border-white/10 dark:bg-black/10">
          {EXPERIENCE_FORM_STEPS.map((step, index) => (
            <button
              key={step.title}
              type="button"
              onClick={() => { f.setActiveStep(index); f.setValidationErrors([]); f.setError(''); }}
              className={`flex min-h-16 items-start gap-3 rounded-2xl border p-3 text-left transition ${
                f.activeStep === index
                  ? 'border-nile-blue bg-white shadow-sm dark:bg-[#124452]'
                  : 'border-transparent hover:border-line hover:bg-white/70 dark:hover:bg-white/5'
              }`}
              aria-current={f.activeStep === index ? 'step' : undefined}
            >
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                f.activeStep === index ? 'bg-nile-blue text-white' : index < f.activeStep ? 'bg-emerald-100 text-emerald-800' : 'bg-cream text-muted dark:bg-white/10'
              }`}>{index + 1}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-ink dark:text-warm-cream">{step.title}</span>
                <span className="mt-0.5 block text-xs text-muted">{step.description}</span>
              </span>
            </button>
          ))}
        </nav>

        {mode === 'create' && (
          <GoogleMapsImportPanel onImport={f.importFromGooglePlace} />
        )}

        <div className="space-y-6 p-5 sm:p-8">
          <section className={f.activeStep === 0 ? 'space-y-6' : 'hidden'} aria-label="Basic experience details">
            <ExperienceBasicStep
              form={f.form}
              mode={mode}
              initialData={initialData}
              categories={f.categories}
              moods={f.moods}
              optionsLoading={f.optionsLoading}
              imageFile={f.imageFile}
              preview={f.preview}
              fileInput={f.fileInput}
              onUpdate={f.update}
              onUpdateGovernorate={f.updateGovernorate}
              onUpdateCity={f.updateCity}
              onSetImageUrl={f.setImageUrl}
              onToggleMood={f.toggleMood}
              onChooseImage={f.chooseImage}
            />
          </section>

          {f.activeStep === 1 && (
            <ExperienceMapStep
              form={f.form}
              mapLabelFallback={f.mapLabelFallback}
              onMapLabelChange={f.handleMapLabelChange}
              onCoordinatesChange={f.handleCoordinatesChange}
              onMapUrlChange={f.handleMapUrlChange}
            />
          )}

          <section className={f.activeStep === 2 ? 'space-y-6' : 'hidden'} aria-label="Route and services">
            <StopsManager
              stops={f.form.stops}
              onChange={f.handleStopsChange}
              governorate={f.form.governorate}
              city={f.form.city}
              disabled={f.saving}
            />
          </section>

          {f.validationErrors.length > 0 && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-danger space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <AlertCircle className="size-4 shrink-0" />
                <span>Please fix the following before saving:</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {f.validationErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:px-8 dark:border-white/10 dark:bg-[#0f3a48]/95">
          <span className="text-xs text-muted">
            {f.isDirty ? 'Unsaved changes' : 'No changes yet'}{' '}
            <span className="hidden sm:inline">· Step {f.activeStep + 1} of {EXPERIENCE_FORM_STEPS.length}</span>
          </span>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            {f.activeStep > 0 && (
              <AdminButton type="button" onClick={() => { f.setActiveStep((s) => s - 1); f.setValidationErrors([]); f.setError(''); }} disabled={f.saving}>
                Back
              </AdminButton>
            )}
            {f.activeStep < EXPERIENCE_FORM_STEPS.length - 1 ? (
              <AdminButton type="button" variant="primary" onClick={f.continueStep} disabled={f.saving || f.optionsLoading}>
                Continue
              </AdminButton>
            ) : (
              <AdminButton type="submit" variant="primary" disabled={f.saving || f.optionsLoading}>
                <Save className="size-4" />
                {f.saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create experience'}
              </AdminButton>
            )}
          </div>
        </div>
      </form>
    </main>
  );
}
