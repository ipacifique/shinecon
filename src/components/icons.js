'use client';

import * as LucideIcons from 'lucide-react';

const emojiMap = {
  '📢': 'megaphone',
  '⛪': 'church',
  '👥': 'users',
  '⛺': 'tent',
  '⭐': 'star',
  '🎶': 'music',
  '🔔': 'bell',
  '💡': 'lightbulb',
  '🎉': 'party-popper',
  '❤️': 'heart',
  '💰': 'wallet',
  '🏛️': 'church',
  '📋': 'clipboard-list',
  '📊': 'bar-chart-2',
  '🎯': 'target',
  '💎': 'gem',
  '🏗️': 'hammer',
  '🌟': 'star',
  '🎵': 'music',
  '✈️': 'plane',
  '🎁': 'gift',
};

const nameAliases = {
  'bar-chart': 'BarChart2',
  'bar-chart-2': 'BarChart2',
  'line-chart': 'LineChart',
  'edit': 'Pencil',
  'trash': 'Trash2',
  'alert-triangle': 'AlertTriangle',
  'shield-check': 'ShieldCheck',
  'shield-x': 'ShieldX',
  'clipboard-check': 'ClipboardCheck',
  'clipboard-list': 'ClipboardList',
  'message-square': 'MessageSquare',
  'dollar-sign': 'DollarSign',
  'party-popper': 'PartyPopper',
  'hard-drive': 'HardDrive',
  'life-buoy': 'LifeBuoy',
  'chevron-right': 'ChevronRight',
  'check-circle': 'CheckCircle',
  'arrow-up': 'ArrowUp',
  'map-pin': 'MapPin',
};

function resolveColor(c) {
  if (!c) return '#D4A843';
  if (typeof c !== 'string') return c;
  const trimmed = c.trim();
  if (
    trimmed.startsWith('var(') ||
    trimmed.startsWith('rgb') ||
    trimmed.startsWith('hsl') ||
    trimmed === 'currentColor' ||
    trimmed === 'transparent'
  ) {
    return trimmed;
  }
  if (/^[0-9A-Fa-f]{3,8}$/.test(trimmed)) {
    return `#${trimmed}`;
  }
  return trimmed;
}

function getIconComponent(rawName) {
  if (!rawName) return LucideIcons.Sparkles;

  const mapped = emojiMap[rawName] || rawName;

  // 1. Direct match on LucideIcons
  if (LucideIcons[mapped]) {
    return LucideIcons[mapped];
  }

  // 2. Check alias map
  const alias = nameAliases[String(mapped).toLowerCase()];
  if (alias && LucideIcons[alias]) {
    return LucideIcons[alias];
  }

  // 3. Convert kebab-case or snake_case to PascalCase
  const pascal = String(mapped)
    .split(/[-_ ]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('');

  if (LucideIcons[pascal]) {
    return LucideIcons[pascal];
  }

  // 4. Case-insensitive search on LucideIcons keys
  const lowerMapped = String(mapped).toLowerCase().replace(/[-_ ]/g, '');
  const matchedKey = Object.keys(LucideIcons).find(
    (key) => key.toLowerCase() === lowerMapped
  );
  if (matchedKey && LucideIcons[matchedKey]) {
    return LucideIcons[matchedKey];
  }

  return LucideIcons.Sparkles;
}

export function OnlineLogoIcon({
  name,
  color = '#D4A843',
  size = 20,
  className = '',
  style = {},
  ...props
}) {
  if (!name) {
    const Fallback = LucideIcons.Sparkles;
    return (
      <Fallback
        size={size}
        color={resolveColor(color)}
        className={className}
        style={{
          display: 'inline-block',
          verticalAlign: 'middle',
          filter: 'drop-shadow(0 0 2px rgba(212, 168, 67, 0.3))',
          ...style,
        }}
        {...props}
      />
    );
  }

  // If name is an image URL or local path
  if (
    typeof name === 'string' &&
    (name.startsWith('http://') ||
      name.startsWith('https://') ||
      name.startsWith('/'))
  ) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={name}
        alt={name}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'inline-block',
          verticalAlign: 'middle',
          filter: 'drop-shadow(0 0 2px rgba(212, 168, 67, 0.3))',
          ...style,
        }}
        className={className}
        loading="lazy"
        decoding="async"
        {...props}
      />
    );
  }

  // Check if it's an unmapped emoji character
  const isEmoji = /\p{Extended_Pictographic}/u.test(String(name));
  if (isEmoji && !emojiMap[name]) {
    return (
      <span
        style={{
          fontSize: size,
          lineHeight: 1,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          verticalAlign: 'middle',
          ...style,
        }}
        className={className}
        {...props}
      >
        {name}
      </span>
    );
  }

  const IconComp = getIconComponent(name);
  const resolvedColor = resolveColor(color);

  return (
    <IconComp
      size={size}
      color={resolvedColor}
      className={className}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        filter: 'drop-shadow(0 0 2px rgba(212, 168, 67, 0.3))',
        ...style,
      }}
      {...props}
    />
  );
}

export function IconHome({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="home" color={color} size={size} className={className} {...props} />;
}

export function IconGive({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="wallet" color={color} size={size} className={className} {...props} />;
}

export function IconTarget({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="target" color={color} size={size} className={className} {...props} />;
}

export function IconClipboard({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="clipboard-check" color={color} size={size} className={className} {...props} />;
}

export function IconMegaphone({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="megaphone" color={color} size={size} className={className} {...props} />;
}

export function IconSparkles({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="sparkles" color={color} size={size} className={className} {...props} />;
}

export function IconUser({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="user" color={color} size={size} className={className} {...props} />;
}

export function IconUsers({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="users" color={color} size={size} className={className} {...props} />;
}

export function IconChart({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="line-chart" color={color} size={size} className={className} {...props} />;
}

export function IconCalendar({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="calendar" color={color} size={size} className={className} {...props} />;
}

export function IconMessage({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="message-square" color={color} size={size} className={className} {...props} />;
}

export function IconFileText({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="file-text" color={color} size={size} className={className} {...props} />;
}

export function IconSettings({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="settings" color={color} size={size} className={className} {...props} />;
}

export function IconShield({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="shield-check" color={color} size={size} className={className} {...props} />;
}

export function IconDollar({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="dollar-sign" color={color} size={size} className={className} {...props} />;
}

export function IconHourglass({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="hourglass" color={color} size={size} className={className} {...props} />;
}

export function IconChurch({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="church" color={color} size={size} className={className} {...props} />;
}

export function IconDownload({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="download" color={color} size={size} className={className} {...props} />;
}

export function IconEye({ size = 20, color = '#D4A843', className = '', ...props }) {
  return <OnlineLogoIcon name="eye" color={color} size={size} className={className} {...props} />;
}
