// Support circles lead with kind pink instead of joy yellow, so they feel gentle rather than celebratory.
export default function CirclesLayout({ children }: { children: React.ReactNode }) {
  return <div className="circle-space">{children}</div>;
}
