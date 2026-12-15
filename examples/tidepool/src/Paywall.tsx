// A paywall with four mistakes the checks catch. See ../README.md for the output.
export function Paywall() {
  return (
    <Sheet>
      <Text style={{ textTransform: 'uppercase' }}>Best value</Text>
      <Title>Swim smarter with unlimited alerts</Title>
      <Price>$2.99 a month</Price>
      <Button>Donate to keep Tidepool free</Button>
    </Sheet>
  );
}
