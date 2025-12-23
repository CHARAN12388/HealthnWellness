
export interface Avatar {
  id: string;
  name: string;
  tagline: string;
  url: string;
  gender: 'male' | 'female' | 'neutral';
}

export const AVATARS: Avatar[] = [
  // FEMALE AVATARS - Optimized with w=400&q=80
  {
    id: 'f_yoga',
    name: 'Zen Zoe',
    tagline: 'Flexibility is strength.',
    url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },
  {
    id: 'f_runner',
    name: 'Speedy Sarah',
    tagline: 'Catch me if you can!',
    url: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },
  {
    id: 'f_power',
    name: 'Mighty Maya',
    tagline: 'Heavy weights, light heart.',
    url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },
  {
    id: 'f_hiker',
    name: 'Trailblazer Tara',
    tagline: 'The view is better from the top.',
    url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },
  {
    id: 'f_swimmer',
    name: 'Splashy Sophie',
    tagline: 'Just keep swimming.',
    url: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },
  {
    id: 'f_chef',
    name: 'Nutri-Nora',
    tagline: 'Fuel your fire.',
    url: 'https://images.unsplash.com/photo-1556911220-e15595b6a981?auto=format&fit=crop&w=400&q=80',
    gender: 'female'
  },

  // MALE AVATARS - Optimized with w=400&q=80
  {
    id: 'm_boxer',
    name: 'Brawny Ben',
    tagline: 'Roll with the punches.',
    url: 'https://images.unsplash.com/photo-1549476464-37392f717541?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  },
  {
    id: 'm_yogi',
    name: 'Mindful Mark',
    tagline: 'Inhale peace, exhale reps.',
    url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  },
  {
    id: 'm_athlete',
    name: 'Olympic Oliver',
    tagline: 'Citius, Altius, Fortius.',
    url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  },
  {
    id: 'm_heavy',
    name: 'Tank Tom',
    tagline: 'Unstoppable momentum.',
    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  },
  {
    id: 'm_explorer',
    name: 'Venture Victor',
    tagline: 'Find your limits.',
    url: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  },
  {
    id: 'm_surfer',
    name: 'Radical Rick',
    tagline: 'Catch the wellness wave.',
    url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=400&q=80',
    gender: 'male'
  }
];
