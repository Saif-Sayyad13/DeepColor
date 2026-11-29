import { generateStaticParams } from './page-server';
import { DemoPageClient } from './page-client';

export { generateStaticParams };

export default async function DemoPage({ params }: { params: Promise<{ demo: 'male' | 'female' }> }) {
  const { demo } = await params;
  return <DemoPageClient demo={demo} />;
}