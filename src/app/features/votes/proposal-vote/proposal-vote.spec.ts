import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ProposalVote } from './proposal-vote';

describe('ProposalVote', () => {
  it('sends 5 for "A favor" and removes the vote when clicked again', () => {
    TestBed.configureTestingModule({
      imports: [ProposalVote],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ProposalVote);
    const proposal = { id: 'p1', my_vote: null, votes_count: 0, average: null, status: 'pending' };
    fixture.componentRef.setInput('proposal', proposal);
    const http = TestBed.inject(HttpTestingController);
    const url = `${environment.apiUrl}/proposals/p1/votes`;

    fixture.componentInstance.vote(5);
    const put = http.expectOne(url);
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ value: 5 });

    fixture.componentRef.setInput('proposal', { ...proposal, my_vote: 5 });
    fixture.componentInstance.vote(5);
    expect(http.expectOne(url).request.method).toBe('DELETE');
  });
});
