import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  const getColors = () => {
    switch(status) {
      case 'Approved':
      case 'Verified':
      case 'Active':
      case 'Available':
      case 'Completed':
        return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200';
      case 'Pending Payment':
      case 'Pending':
      case 'Scheduled':
      case 'Busy':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200';
      case 'Payment Verified':
      case 'Ongoing':
        return 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200';
      case 'Under Review':
      case 'Revision Required':
        return 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200';
      case 'Rejected':
      case 'Failed':
      case 'Cancelled':
      case 'Inactive':
      case 'On Leave':
        return 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200';
    }
  };

  return (
    <Badge variant="outline" className={`${getColors()} font-semibold shadow-sm`}>
      {status}
    </Badge>
  );
}
