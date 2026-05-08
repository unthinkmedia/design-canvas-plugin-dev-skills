/**
 * AnnotationStore — CRUD for voice annotations keyed by element selector.
 * Persists via ctx.services.storage across sessions.
 */

export interface Annotation {
  id: string;
  selector: string;
  label: string;      // human-readable element label
  text: string;       // refined annotation text
  rawTranscript: string;
  createdAt: number;
}

export class AnnotationStore {
  private annotations: Map<string, Annotation> = new Map();
  private storage: { get: (k: string) => any; set: (k: string, v: any) => void };
  private readonly STORAGE_KEY = 'voice-annotations-v1';

  constructor(storage: { get: (k: string) => any; set: (k: string, v: any) => void }) {
    this.storage = storage;
    this.load();
  }

  private load(): void {
    const saved = this.storage.get(this.STORAGE_KEY);
    if (Array.isArray(saved)) {
      for (const a of saved) {
        this.annotations.set(a.id, a);
      }
    }
  }

  private persist(): void {
    this.storage.set(this.STORAGE_KEY, Array.from(this.annotations.values()));
  }

  add(annotation: Annotation): void {
    this.annotations.set(annotation.id, annotation);
    this.persist();
  }

  delete(id: string): void {
    this.annotations.delete(id);
    this.persist();
  }

  getAll(): Annotation[] {
    return Array.from(this.annotations.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  getById(id: string): Annotation | undefined {
    return this.annotations.get(id);
  }

  clear(): void {
    this.annotations.clear();
    this.persist();
  }
}
