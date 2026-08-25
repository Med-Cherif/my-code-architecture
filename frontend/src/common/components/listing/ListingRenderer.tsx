interface ListingRendererProps {
  isEmpty: boolean;
  emptyFallback: React.ReactNode;
  children: React.ReactNode;
}

const ListingRenderer = ({
  isEmpty,
  emptyFallback,
  children,
}: ListingRendererProps) => {
  if (isEmpty) return emptyFallback;
  return children;
};

export default ListingRenderer;
