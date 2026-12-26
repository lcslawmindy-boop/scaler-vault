import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';

// Single entry point for every buy button.
// item: { item_type: 'course' | 'build' | 'bundle' | 'plan', item_id?, tier? }
export function useCheckout() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  return (item) => {
    base44.analytics.track({ eventName: 'checkout_click', properties: { item_type: item.item_type } });
    if (!isAuthenticated) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    toast({
      title: 'Checkout opens soon',
      description: 'Payments are being connected. Nothing was charged.',
    });
  };
}