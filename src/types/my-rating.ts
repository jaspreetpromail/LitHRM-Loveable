export interface IRMyRating {
    id?: string;
    month?: string;
    year?: string;
    comment?: string;
    averageRating?: number;
    designation?: {
        id?: string;
        name?: string;
        department?: {
            id?: string;
            name?: string;
            status?: string;
            createdAt?: string;
            updatedAt?: string;
        };
    };
    departmentRatingFactors?: Array<{
        id?: string;
        designation?: {
            id?: string;
            name?: string;
            department?: {
                id?: string;
                name?: string;
                status?: string;
                createdAt?: string;
                updatedAt?: string;
            };
        };
        ratingFactor?: {
            factor?: {
                id?: string;
                name?: string;
                description?: string;
                createdAt?: string;
                updatedAt?: string;
            };
            ratingValues?: Array<{
                id?: string;
                ratingName?: string;
                ratingValue?: number;
                createdAt?: string;
                updatedAt?: string;
            }>;
        };
    }>;
    ratingTo?: {
        id?: string;
        fullName?: string;
        dob?: string;
        bloodGroup?: string;
        address?: string;
        employeeId?: string;
        employeeType?: string;
        imgUrl?:string;
        designation?: {
            id?: string;
        };
        dateOfJoining?: string;
        reportingManager?: string;
        aadharNumber?: string;
        panNumber?: string;
        taxInformation?: Record<string, any>;
        salaryInformation?: Record<string, any>;
        leaveDetails?: Record<string, any>;
        leaveBalance?: number;
        createdAt?: string;
        updatedAt?: string;
        department?: {
            id?: string;
        };
        user?: {
            id?: string;
        };
    };
}
