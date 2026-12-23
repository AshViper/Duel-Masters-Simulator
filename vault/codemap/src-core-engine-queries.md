---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2296行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L649 **export** fn `canTapAbility`
- L659 **export** fn `tapAbilitySources`
- L667 **export** fn `gearsOn`
- L672 **export** fn `matchFace`
- L698 **export** interface `ActiveStatic`
- L705 **export** fn `activeStatics`
- L709 fn `activeStaticsImpl`
- L732 **export** fn `abilitiesIgnored`
- L742 fn `faceUpShieldsIgnored`
- L746 fn `turnIgnored`
- L760 fn `permanentIgnores`
- L771 **export** fn `spellEffectsIgnored`
- L778 fn `namedIgnored`
- L787 **export** fn `cardLabel`
- L804 **export** fn `shieldTriggerIgnored`
- L821 **export** fn `shieldTriggerLocked`
- L829 fn `ownerMatches`
- L833 fn `appliesToCreature`
- L843 fn `mergeKeywords`
- L862 **export** fn `keywords`
- L866 fn `keywordsImpl`
- L893 **export** fn `withoutAttackLocks`
- L899 **export** fn `ignoresAttackLocks`
- L903 **export** fn `power`
- L909 fn `staticPower`
- L919 fn `powerImpl`
- L945 **export** fn `foeCutCandidates`
- L949 **export** fn `breakerCount`
- L969 fn `justDiving`
- L976 **export** fn `isUntargetable`
- L992 **export** fn `cannotBeAttacked`
- L998 **export** fn `oncePerTurnCostMods`
- L1019 **export** fn `effectiveCost`
- L1027 fn `effectiveCostImpl`
- L1124 fn `civFloor`
- L1129 **export** fn `evolveCount`
- L1134 fn `bestEvolveTotal`
- L1141 **export** fn `tapDiscount`
- L1147 **export** fn `usesHyperEnergy`
- L1159 **export** fn `sasageruCandidates`
- L1171 **export** fn `minimalSacrifice`
- L1186 **export** fn `playLimitReached`
- L1201 **export** fn `isAura`
- L1205 **export** fn `isCrossGear`
- L1210 **export** fn `isGrCard`
- L1215 **export** fn `canCross`
- L1225 **export** fn `openDeckTop`
- L1230 **export** fn `cannotLeaveNow`
- L1241 **export** fn `cuteness`
- L1247 **export** fn `cannotLose`
- L1257 **export** fn `handProtected`
- L1262 **export** fn `forcedAttackers`
- L1268 **export** const `sharesGraveSpellCiv`
- L1276 **export** fn `entryBlocked`
- L1296 **export** fn `useBlocked`
- L1316 **export** fn `freeCross`
- L1321 **export** fn `crossCost`
- L1334 **export** fn `crossPayment`
- L1344 **export** fn `playRestriction`
- L1393 **export** fn `isSummoningSick`
- L1402 **export** fn `canAttackWith`
- L1406 fn `canAttackWithImpl`
- L1429 **export** fn `attackTargets`
- L1438 fn `attackTargetsImpl`
- L1501 **export** fn `blockersFor`
- L1534 fn `wantsPermanent`
- L1538 **export** fn `targetCandidates`
- L1570 **export** fn `faceUpShieldCards`
- L1574 **export** fn `countQuantity`
- L1614 **export** fn `evalCondition`
- L1885 fn `simpleSpec`
- L1890 **export** fn `multiEvolveSpec`
- L1895 **export** fn `evolveSourceCandidates`
- L1913 fn `slotsMatch`
- L1919 **export** fn `validEvolveSources`
- L1931 **export** fn `defaultEvolveSources`
- L1959 **export** fn `evolutionBases`
- L1981 fn `matchesEvolvesFrom`
- L1990 **export** fn `canBeEvolutionSource`
- L2004 **export** fn `choosePayment`
- L2012 **export** fn `untappedPaySources`
- L2020 **export** fn `manaNumber`
- L2026 **export** fn `payMana`
- L2082 fn `assignCivs`
- L2100 **export** fn `altCost`
- L2111 fn `altCostBase`
- L2138 **export** fn `altPayment`
- L2145 fn `spellUnpayable`
- L2149 **export** fn `altPlaysOf`
- L2166 **export** fn `altUsable`
- L2182 **export** fn `canPlayAlt`
- L2190 **export** fn `fushigiCandidates`
- L2194 **export** fn `canPlay`
- L2198 fn `canPlayImpl`
- L2219 **export** fn `untappedManaCount`
- L2224 **export** fn `resolvingSpells`
- L2231 **export** fn `handCards`
- L2238 **export** fn `zoneList`
- L2242 **export** fn `isIdle`
- L2246 **export** fn `instancesIn`
- L2251 **export** fn `swapOf`
- L2260 **export** fn `attackSwapCandidates`
- L2292 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1616 · and:1618 · or:1620 · compare:1622 · enteredRaceThisTurn:1629 · attackedThisTurn:1631 · linkedWith:1633 · extraTurnNow:1639 · selfIsEvolution:1641 · summonedThisTurn:1647 · otherBrokeThisTurn:1649 · castThisTurn:1651 · turnTally:1653 · chosenDistinctNames:1671 · didNot:1675 · leftBattleThisTurn:1677 · shieldLeftThisTurn:1679 · gravePutThisTurn:1681 · enteredFreeThisTurn:1683 · nthAttackThisTurn:1685 · enteredNamedThisTurn:1687 · firstAttackThisTurn:1689 · crossed:1691 · entry:1695 · godLinked:1704 · shieldForce:1706 · selfPower:1710 · paidWithRace:1715 · hadUnderCost:1717 · godLinkCount:1719 · selfMatches:1721 · attackingPlayer:1723 · shieldAddedThisTurn:1725 · discardedThisTurn:1727 · destroyedThisTurn:1729 · attackingCreature:1731 · abareAttack:1733 · firstOwnDestroyed:1737 · selfAttacking:1739 · civsInBattle:1741 · hostAlsoGear:1753 · otherEquipped:1757 · firstOfName:1759 · gearAttached:1761 · ownPowerLargest:1765 · underHas:1769 · chosenLostBattle:1771 · leftTapped:1773 · manaMoreThanFoe:1775 · soulKinds:1777 · chosenTotalCost:1779 · otherAwokeThisTurn:1781 · goingSecond:1783 · enteredLastOwnTurn:1785 · leftByFoeEffect:1787 · ownFirstTurn:1789 · sameNameCount:1791 · battleWinsThisTurn:1795 · brokeThisAttack:1797 · brokeShieldThisTurn:1799 · selfTapped:1801 · wonBattleThisTurn:1804 · selfEnteredThisTurn:1806 · attackedWithPower:1808 · subjectEnteredFree:1812 · enteredThisTurn:1817 · hasAura:1821 · olCrossed:1825 · underCount:1829 · opponentTurn:1831 · inExtraTurn:1833 · selfUnattackedThisTurn:1835 · firstAttackOnMe:1837 · shieldsBrokenThisTurn:1839 · playedFreeThisTurn:1841 · enteredByRevolution:1845 · usedThisTurn:1847 · chosenMatches:1849 · selfEnteredByAlt:1854 · selfHyper:1857 · selfHasWeapon:1859 · selfFirstTap:1861 · selfAttackCount:1862 · selfSealed:1867 · manaPutThisTurn:1869 · selfUntappedAtStart:1871 · firstTapThisTurn:1873

