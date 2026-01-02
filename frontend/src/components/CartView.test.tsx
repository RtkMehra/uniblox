import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import CartView from './CartView';
import { cartApi, checkoutApi } from '../services/api';
import { CartItem, Cart } from '../types';

// Mock dependencies
vi.mock('../services/api', () => ({
    cartApi: {
        addItems: vi.fn(),
        updateItem: vi.fn(),
        getCart: vi.fn(),
        applyDiscount: vi.fn(),
        removeDiscount: vi.fn(),
    },
    checkoutApi: {
        checkout: vi.fn(),
        getUserOrders: vi.fn(),
    },
}));

describe('CartView', () => {
    const mockSetUserId = vi.fn();
    const mockUserId = 'user1';

    const sampleProduct: CartItem = {
        productId: 'top1',
        name: 'Luxury Silk Top',
        price: 150,
        quantity: 1,
    };

    const sampleCart: Cart = {
        id: 'cart1',
        userId: mockUserId,
        items: [{ ...sampleProduct, quantity: 2 }],
        subtotal: 300,
        discount: 0,
        total: 300,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (checkoutApi.getUserOrders as any).mockResolvedValue([]);
    });

    it('renders products correctly', async () => {
        // Mock getCart to return null (empty cart behavior)
        (cartApi.getCart as any).mockResolvedValue({ items: [], total: 0, discount: 0, subtotal: 0, userId: mockUserId });

        render(
            <CartView
                userId={mockUserId}
                setUserId={mockSetUserId}
                sampleProducts={[sampleProduct]}
            />
        );

        // Check for static element to ensure render
        expect(screen.getByText('Customer ID')).toBeInTheDocument();

        // Use findBy to wait for the element to appear
        const productElements = await screen.findAllByText(/Luxury Silk Top/i);
        expect(productElements.length).toBeGreaterThan(0);
        expect(await screen.findByText('$150.00')).toBeInTheDocument();
    });

    it('calls addItems when Add Item is clicked', async () => {
        (cartApi.addItems as any).mockResolvedValue(sampleCart);

        render(
            <CartView
                userId={mockUserId}
                setUserId={mockSetUserId}
                sampleProducts={[sampleProduct]}
            />
        );

        const addButton = screen.getByText('+');
        fireEvent.click(addButton);

        await waitFor(() => {
            expect(cartApi.addItems).toHaveBeenCalledWith(mockUserId, expect.arrayContaining([
                expect.objectContaining({ productId: 'top1', quantity: 1 })
            ]));
        });
    });

    it('displays cart items when cart is loaded', async () => {
        // Since CartView manages its own cart state via useEffect/API calls,
        // we need to mock the add response or manipulate internal state if possible.
        // However, CartView calls cartApi.addItems and then updates state.

        (cartApi.addItems as any).mockResolvedValue(sampleCart);

        render(
            <CartView
                userId={mockUserId}
                setUserId={mockSetUserId}
                sampleProducts={[sampleProduct]}
            />
        );

        // Trigger add to populate cart
        const addButton = screen.getByText('+');
        fireEvent.click(addButton);

        await waitFor(() => {
            // Check if Shopping Bag updates
            expect(screen.getByText('Shopping Bag (2)')).toBeInTheDocument();
            // Use regex to be more flexible with formatting
            expect(screen.getAllByText(/Luxury Silk Top/i)).toHaveLength(2); // One in Product list, one in Cart list
        });
    });
});
