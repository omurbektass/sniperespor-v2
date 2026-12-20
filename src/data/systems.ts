export type System = {
  id: 'platinum' | 'gold' | 'direksiyon';
  name: string;
  price: number;
  specs: string[];
  featured?: boolean;
  racing?: boolean;
};

export const systems: System[] = [
  {
    id: 'platinum',
    name: 'Platinum',
    price: 85,
    featured: true,
    specs: ['Asus RTX 3060 12GB Ekran Kartı', '280Hz Monitör', 'Ryzen 5 5600X İşlemci', '16 GB Soğutmalı RAM', '120mm Sıvı Soğutucu'],
  },
  {
    id: 'gold',
    name: 'Gold',
    price: 80,
    specs: ['RX 580 Ekran Kartı', '240Hz Monitör', 'Ryzen 7 5700 İşlemci', 'GamePower Pro Set'],
  },
  {
    id: 'direksiyon',
    name: 'Direksiyon Seti',
    price: 200,
    racing: true,
    specs: ['Moza R3 Profesyonel Set', 'Huracan Kokpit', 'Onvo 109 Ekran TV', 'RTX 3060 · Ryzen 5 5600X · 32GB RAM', 'Akvaryum Kasa'],
  },
];
