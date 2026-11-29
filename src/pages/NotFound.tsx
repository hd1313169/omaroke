import { Button, Card, Sub } from '../ui/kit';

export default function NotFound() {
  return (
    <Card>
      <Sub>找不到這個頁面。</Sub>
      <p style={{ marginTop: 12 }}><Button to="/" variant="secondary">回首頁</Button></p>
    </Card>
  );
}
